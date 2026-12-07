import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { safeParseJsonResponse } from '../../utils/imageUpload';

export interface AdminUser {
  id: string;
  email: string;
  role: string;
  websiteId: string;
  websiteName: string;
}

interface AdminAuthContextValue {
  token: string | null;
  user: AdminUser | null;
  checkingSession: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Access & refresh tokens kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const tokenRef = useRef<string | null>(null);
  const refreshTokenRef = useRef<string | null>(null);
  const expiresAtRef = useRef<number>(0);
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);
  const lastRefreshAtRef = useRef<number>(0);

  const applySession = useCallback(
    (nextToken: string | null, nextUser: AdminUser | null, nextRefresh?: string | null, expiresIn?: number) => {
      tokenRef.current = nextToken;
      if (nextRefresh !== undefined) {
        refreshTokenRef.current = nextRefresh;
      }
      if (nextToken && typeof expiresIn === 'number' && expiresIn > 0) {
        expiresAtRef.current = Date.now() + expiresIn * 1000;
      } else if (!nextToken) {
        expiresAtRef.current = 0;
        refreshTokenRef.current = null;
      }
      setToken(nextToken);
      setUser(nextUser);
    },
    []
  );

  const refreshSession = useCallback(async (): Promise<string | null> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await fetch('/api/blog-admin/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(
            refreshTokenRef.current ? { refreshToken: refreshTokenRef.current } : {}
          ),
          cache: 'no-store',
        });

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            applySession(null, null, null);
          }
          return null;
        }

        const data = await safeParseJsonResponse<{
          ok?: boolean;
          token?: string;
          refreshToken?: string | null;
          expiresIn?: number;
          user?: AdminUser;
        }>(res);

        if (!data?.ok || !data.token || !data.user) {
          if (data && data.ok === false) {
            applySession(null, null, null);
          }
          return null;
        }

        lastRefreshAtRef.current = Date.now();
        applySession(
          data.token,
          data.user,
          data.refreshToken ?? refreshTokenRef.current,
          data.expiresIn ?? 3600
        );
        return data.token;
      } catch {
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, [applySession]);

  const logout = useCallback(() => {
    applySession(null, null, null);
    fetch('/api/blog-admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
    }).catch(() => undefined);
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch('/api/blog-admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await safeParseJsonResponse<{
          ok?: boolean;
          token?: string;
          refreshToken?: string | null;
          expiresIn?: number;
          user?: AdminUser;
          error?: string;
        }>(res);
        if (!res.ok || !data?.token || !data?.user) {
          return { ok: false, error: data?.error || 'Authentication failed.' };
        }
        lastRefreshAtRef.current = Date.now();
        applySession(
          data.token,
          data.user,
          data.refreshToken ?? null,
          data.expiresIn ?? 3600
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not reach server. Please try again.' };
      }
    },
    [applySession]
  );

  // Stable identity authFetch so consumer useEffects do not re-trigger on token refresh
  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      let activeToken = tokenRef.current;

      // Proactively refresh if token is expired or within 90s of expiring
      if (
        activeToken &&
        expiresAtRef.current > 0 &&
        Date.now() >= expiresAtRef.current - 90_000
      ) {
        const refreshed = await refreshSession();
        if (refreshed) activeToken = refreshed;
      }

      const buildHeaders = (bearer: string | null) => {
        const h = new Headers(options.headers || {});
        if (bearer) {
          h.set('Authorization', `Bearer ${bearer}`);
        }
        return h;
      };

      let res = await fetch(url, {
        ...options,
        headers: buildHeaders(activeToken),
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (res.status === 401) {
        const refreshed = await refreshSession();
        if (refreshed) {
          res = await fetch(url, {
            ...options,
            headers: buildHeaders(refreshed),
            credentials: 'same-origin',
            cache: 'no-store',
          });
        }
        if (res.status === 401) {
          applySession(null, null, null);
        }
      }

      return res;
    },
    [applySession, refreshSession]
  );

  // Restore session silently on initial load via HttpOnly refresh cookie (when on same origin)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await refreshSession();
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  // Proactive background renewal before access token expires & on tab focus
  useEffect(() => {
    if (!token) return;
    const msUntilExpiry = Math.max(60_000, expiresAtRef.current - Date.now());
    const refreshDelay = Math.max(30_000, msUntilExpiry - 5 * 60_000);
    const timer = window.setTimeout(() => {
      void refreshSession();
    }, refreshDelay);

    const onVisibility = () => {
      const now = Date.now();
      if (
        document.visibilityState === 'visible' &&
        tokenRef.current &&
        expiresAtRef.current > 0 &&
        now >= expiresAtRef.current - 8 * 60_000 &&
        now - lastRefreshAtRef.current >= 60_000
      ) {
        void refreshSession();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onVisibility);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onVisibility);
    };
  }, [token, refreshSession]);

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        user,
        checkingSession,
        login,
        logout,
        authFetch,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}

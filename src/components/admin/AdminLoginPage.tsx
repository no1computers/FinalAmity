import React, { useState, useEffect } from 'react';
import { Lock, Loader2, ArrowLeft, ShieldCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { UNIVERSITY_BRAND } from '../../utils/universityConfig';
import { useAdminAuth } from './AdminAuthContext';

interface AdminLoginPageProps {
  onNavigate: (to: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onNavigate }) => {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [setupMode, setSetupMode] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  useEffect(() => {
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
    document.title = `Admin Login | ${UNIVERSITY_BRAND.universityName} CMS`;

    fetch('/api/blog-admin/status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { hasAdmin?: boolean }) => {
        if (typeof data.hasAdmin === 'boolean') {
          setHasAdmin(data.hasAdmin);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials.');
      return;
    }
    onNavigate('/admin/');
  };

  const handleFirstAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || password.length < 8) {
      setError('Enter an administrator email and a password of at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/blog-admin/setup-first-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'First-admin registration is locked.');
        setLoading(false);
        return;
      }
      const signIn = await login(email, password);
      if (signIn.ok) {
        onNavigate('/admin/');
      } else {
        setSetupMode(false);
        setHasAdmin(true);
        setResetMessage('First administrator registered. Please sign in now.');
      }
    } catch {
      setError('Could not complete initial administrator setup.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    if (!resetEmail.trim()) {
      setError('Enter your administrator email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/blog-admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to send password reset email.');
      } else {
        setResetMessage(
          data.message || 'If that email belongs to an administrator, a reset link has been sent.'
        );
      }
    } catch {
      setError('Network error while requesting password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <img
            src={UNIVERSITY_BRAND.logoUrl}
            alt={UNIVERSITY_BRAND.universityName}
            referrerPolicy="no-referrer"
            className="h-9 object-contain"
          />
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xs font-semibold text-slate-600 hover:text-[#13294b] inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Site</span>
          </button>
        </div>

        <div className="space-y-1.5 border-t border-gray-100 pt-5">
          <div className="flex items-center gap-2 text-[#13294b]">
            <Lock className="w-5 h-5" aria-hidden="true" />
            <h1 className="text-xl font-bold">
              {forgotMode
                ? 'Reset Admin Password'
                : setupMode && !hasAdmin
                ? 'Initial Administrator Setup'
                : `${UNIVERSITY_BRAND.shortName} CMS Admin Sign In`}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {forgotMode
              ? 'Enter your verified Supabase Auth admin email to receive a password recovery link.'
              : `Protected portal for ${UNIVERSITY_BRAND.universityName} blogs, SEO, and student leads.`}
          </p>
        </div>

        {forgotMode ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="admin@university.edu"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            {resetMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>Send Recovery Email</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setError('');
              }}
              className="w-full text-xs font-semibold text-[#13294b] hover:underline cursor-pointer"
            >
              Return to Sign In
            </button>
          </form>
        ) : setupMode && !hasAdmin ? (
          <form onSubmit={handleFirstAdminSetup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                First Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>
            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#13294b] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Creating Admin...' : 'Claim Initial Admin Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrator Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter authorized admin email"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError('');
                    setResetEmail(email);
                  }}
                  className="text-[11px] font-semibold text-[#1a315b] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            {resetMessage && <p className="text-xs text-emerald-700 font-medium">{resetMessage}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying with Supabase Auth...</span>
                </>
              ) : (
                <span>Sign In to Admin Panel</span>
              )}
            </button>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {hasAdmin
                    ? 'Admin registration locked (Master Admin verified)'
                    : 'No admin registered yet'}
                </span>
              </span>
              {!hasAdmin && (
                <button
                  type="button"
                  onClick={() => setSetupMode(true)}
                  className="text-[#13294b] font-semibold hover:underline cursor-pointer"
                >
                  Setup First Admin
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Lock, Loader2, ArrowLeft, ShieldCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { safeParseJsonResponse } from '../../utils/imageUpload';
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

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
    document.title = `Admin Login | ${UNIVERSITY_BRAND.universityName} CMS`;

    const rawHash = window.location.hash.replace(/^#/, '');
    if (rawHash) {
      const params = new URLSearchParams(rawHash);
      const token = params.get('access_token');
      const type = params.get('type');
      if (token && type === 'recovery') {
        setRecoveryToken(token);
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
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
      const data = await safeParseJsonResponse<{ ok?: boolean; message?: string; error?: string }>(res);
      if (!res.ok) {
        setError(data?.error || 'Unable to send password reset email.');
      } else {
        setResetMessage(
          data?.message || 'If that email belongs to an administrator, a reset link has been sent.'
        );
      }
    } catch {
      setError('Network error while requesting password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/blog-admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: recoveryToken, newPassword }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Could not update password. Recovery link may have expired.');
      } else {
        setRecoveryToken('');
        setNewPassword('');
        setConfirmPassword('');
        setResetMessage('Password updated successfully! You can sign in now.');
      }
    } catch {
      setError('Network error while resetting password.');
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
              {recoveryToken
                ? 'Set New Admin Password'
                : forgotMode
                ? 'Reset Admin Password'
                : `${UNIVERSITY_BRAND.shortName} CMS Admin Sign In`}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {recoveryToken
              ? 'Choose a new strong password for your authorized Master Admin account.'
              : forgotMode
              ? 'Enter your authorized administrator email to receive a password recovery link.'
              : `Restricted portal for ${UNIVERSITY_BRAND.universityName} blogs, SEO, and student leads.`}
          </p>
        </div>

        {recoveryToken ? (
          <form onSubmit={handleCompleteRecovery} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13294b]"
              />
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>Save New Password</span>
            </button>
          </form>
        ) : forgotMode ? (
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
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Public signup disabled · Authorized admins only</span>
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

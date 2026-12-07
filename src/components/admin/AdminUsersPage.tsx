import React, { useEffect, useState, useCallback } from 'react';
import {
  UserPlus,
  ShieldCheck,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Lock,
  MailCheck,
  Clock,
} from 'lucide-react';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { useAdminAuth } from './AdminAuthContext';

interface ManagedAdminUser {
  user_id: string;
  email: string;
  role: string;
  website_id: string | null;
  last_sign_in_at: string | null;
  created_at: string | null;
}

interface PendingApprovalItem {
  id: string;
  email: string;
  role: 'website_admin' | 'editor';
  website_id: string;
  requested_by_email: string;
  email_sent: boolean;
  expires_at: string;
  created_at: string;
}

export const AdminUsersPage: React.FC = () => {
  const { authFetch, user } = useAdminAuth();
  const [users, setUsers] = useState<ManagedAdminUser[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'website_admin' | 'editor'>('website_admin');
  const [requireEmailApproval, setRequireEmailApproval] = useState(true);
  const [creating, setCreating] = useState(false);

  const [processingApprovalId, setProcessingApprovalId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, pendingRes] = await Promise.all([
        authFetch('/api/blog-admin/users'),
        authFetch('/api/blog-admin/pending-approvals'),
      ]);
      const data = await safeParseJsonResponse<{
        ok?: boolean;
        users?: ManagedAdminUser[];
        error?: string;
      }>(usersRes);
      if (usersRes.ok && data?.ok && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not load authorized users.' });
      }

      if (pendingRes.ok) {
        const pendingData = await safeParseJsonResponse<{
          ok?: boolean;
          approvals?: PendingApprovalItem[];
        }>(pendingRes);
        if (pendingData?.ok && Array.isArray(pendingData.approvals)) {
          setPendingApprovals(pendingData.approvals);
        }
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Failed to reach server while loading users.' });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!newEmail.trim() || newPassword.length < 8) {
      setFeedback({
        type: 'err',
        msg: 'Enter a valid email and a password of at least 8 characters.',
      });
      return;
    }

    setCreating(true);
    try {
      const res = await authFetch('/api/blog-admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newEmail.trim(),
          password: newPassword,
          role: newRole,
          requireEmailApproval,
        }),
      });
      const data = await safeParseJsonResponse<{
        ok?: boolean;
        pending?: boolean;
        emailSent?: boolean;
        masterEmail?: string;
        error?: string;
      }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Could not create user.' });
      } else if (data.pending) {
        setFeedback({
          type: 'ok',
          msg: data.emailSent
            ? `Approval notification sent to ${data.masterEmail}. Click "Allow & Create Admin" in your email (or approve below) to activate ${newEmail.trim()}.`
            : `Pending approval created for ${newEmail.trim()}. Email provider (RESEND_API_KEY) is not configured yet—click "Allow & Create" in Pending Approvals below to activate.`,
        });
        setNewEmail('');
        setNewPassword('');
        setNewRole('website_admin');
        await loadUsers();
      } else {
        setFeedback({
          type: 'ok',
          msg: `Authorized admin user ${newEmail.trim()} created successfully.`,
        });
        setNewEmail('');
        setNewPassword('');
        setNewRole('website_admin');
        await loadUsers();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while creating user.' });
    } finally {
      setCreating(false);
    }
  };

  const handlePendingDecision = async (id: string, decision: 'allow' | 'deny') => {
    setProcessingApprovalId(id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/blog-admin/pending-approvals/${encodeURIComponent(id)}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; status?: string; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Could not process approval.' });
      } else {
        setFeedback({
          type: 'ok',
          msg:
            decision === 'allow'
              ? 'User approved and activated successfully.'
              : 'Pending user request rejected and removed.',
        });
        await loadUsers();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while processing approval.' });
    } finally {
      setProcessingApprovalId(null);
    }
  };

  const handleRemoveUser = async (userId: string) => {
    setRemovingId(userId);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/blog-admin/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE',
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Could not revoke user access.' });
      } else {
        setFeedback({ type: 'ok', msg: 'Admin access revoked successfully.' });
        setConfirmRemoveId(null);
        await loadUsers();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while removing user access.' });
    } finally {
      setRemovingId(null);
    }
  };

  if (user?.role !== 'master_admin') {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 max-w-xl text-center space-y-2">
        <Lock className="w-8 h-8 text-rose-600 mx-auto" />
        <h2 className="text-lg font-bold text-[#13294b]">Master Administrator Only</h2>
        <p className="text-sm text-slate-600">
          Only the Master Administrator can view, create, or revoke admin users.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Create New Authorized User */}
      <form
        onSubmit={handleCreateUser}
        className="bg-white border border-gray-200 rounded-xl p-6 space-y-5"
      >
        <div className="border-b border-gray-100 pb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#13294b] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#13294b]" />
              <span>Create Authorized Admin User</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Public registration is permanently disabled. Only you (Master Admin) can approve and create accounts.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Master Admin Control</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              User Email *
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="staff@example.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password (min 8 chars) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Access Role
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'website_admin' | 'editor')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#13294b]"
            >
              <option value="website_admin">Website Admin (Blogs &amp; Leads)</option>
              <option value="editor">Editor (Blogs Only)</option>
            </select>
          </div>
        </div>

        <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <input
            id="require-email-approval"
            type="checkbox"
            checked={requireEmailApproval}
            onChange={(e) => setRequireEmailApproval(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#13294b] cursor-pointer"
          />
          <label htmlFor="require-email-approval" className="text-xs text-slate-700 cursor-pointer">
            <span className="font-semibold text-[#13294b]">
              Require Master Admin Email Approval before activation
            </span>
            <span className="block text-slate-500 mt-0.5">
              When checked, a confirmation request is sent to your Master Admin email ({user.email}) and held in Pending Approvals until you allow it.
            </span>
          </label>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="px-5 py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {creating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : requireEmailApproval ? (
            <MailCheck className="w-4 h-4" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          <span>
            {creating
              ? 'Submitting...'
              : requireEmailApproval
              ? 'Send Approval Notification'
              : 'Create Admin User Now'}
          </span>
        </button>
      </form>

      {/* Pending Email Approvals Queue */}
      {pendingApprovals.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl overflow-hidden">
          <div className="px-6 py-3.5 border-b border-amber-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Pending Admin Approvals ({pendingApprovals.length})</span>
            </h3>
            <span className="text-xs text-amber-800">
              Account stays inactive until you click Allow
            </span>
          </div>
          <div className="divide-y divide-amber-200/70">
            {pendingApprovals.map((item) => (
              <div
                key={item.id}
                className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-white/70"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.email}{' '}
                    <span className="text-xs font-medium text-slate-500">({item.role})</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.email_sent ? 'Approval email sent' : 'Awaiting Master Admin approval'} ·
                    Expires {new Date(item.expires_at).toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={processingApprovalId === item.id}
                    onClick={() => handlePendingDecision(item.id, 'allow')}
                    className="px-3 py-1.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {processingApprovalId === item.id ? 'Processing...' : 'Allow & Create'}
                  </button>
                  <button
                    type="button"
                    disabled={processingApprovalId === item.id}
                    onClick={() => handlePendingDecision(item.id, 'deny')}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Authorized Users Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#13294b]">Authorized Admin Users</h3>
          <span className="text-xs text-slate-500">{users.length} account(s)</span>
        </div>

        {loading ? (
          <div className="p-8 text-sm text-slate-500 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading authorized users...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No admin users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Last Sign In</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => {
                  const isMaster = u.role === 'master_admin';
                  return (
                    <tr key={u.user_id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-medium text-slate-900">{u.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                            isMaster
                              ? 'bg-[#13294b] text-[#feca21]'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {u.website_id || 'All Websites'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {u.last_sign_in_at
                          ? new Date(u.last_sign_in_at).toLocaleString()
                          : 'Never'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {isMaster ? (
                          <span className="text-xs text-slate-400 font-medium">Owner Protected</span>
                        ) : confirmRemoveId === u.user_id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={removingId === u.user_id}
                              onClick={() => handleRemoveUser(u.user_id)}
                              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {removingId === u.user_id ? 'Removing...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="px-2.5 py-1 rounded border border-gray-300 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(u.user_id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

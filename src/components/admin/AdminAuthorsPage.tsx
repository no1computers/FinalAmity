import React, { useEffect, useState, useRef } from 'react';
import { Plus, Edit3, Trash2, Upload, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { BlogAuthor } from '../../data/blogData';
import { useAdminAuth } from './AdminAuthContext';

export const AdminAuthorsPage: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Academic & Career Advisor');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadAuthors = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/authors');
      const data = (await res.json()) as { ok?: boolean; authors?: BlogAuthor[] };
      if (data.ok && Array.isArray(data.authors)) setAuthors(data.authors);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuthors();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRole('Academic & Career Advisor');
    setAvatarUrl('');
    setBio('');
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ type: 'err', msg: 'Author image must be under 4 MB.' });
      return;
    }
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Read error'));
        reader.readAsDataURL(file);
      });
      const res = await authFetch('/api/blog-admin/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataBase64: base64, title: `${name || 'Author'} Avatar` }),
      });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback({ type: 'err', msg: data.error || 'Failed to upload author image.' });
        return;
      }
      setAvatarUrl(data.url);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim()) {
      setFeedback({ type: 'err', msg: 'Author name is required.' });
      return;
    }

    setSaving(true);
    const endpoint = editingId
      ? `/api/admin/authors/${encodeURIComponent(editingId)}`
      : '/api/admin/authors';
    const res = await authFetch(endpoint, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        role: role.trim(),
        avatar_url: avatarUrl.trim(),
        bio: bio.trim(),
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setSaving(false);

    if (!res.ok || !data.ok) {
      setFeedback({ type: 'err', msg: data.error || 'Failed to save author.' });
      return;
    }

    setFeedback({ type: 'ok', msg: editingId ? 'Author updated.' : 'Author created.' });
    resetForm();
    loadAuthors();
  };

  const handleDelete = async (author: BlogAuthor) => {
    setFeedback(null);
    const res = await authFetch(`/api/admin/authors/${encodeURIComponent(author.id)}`, {
      method: 'DELETE',
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setFeedback({
        type: 'err',
        msg: data.error || 'Cannot delete author with existing blog associations.',
      });
      return;
    }
    setFeedback({ type: 'ok', msg: `Removed author "${author.name}".` });
    loadAuthors();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add / Edit Author Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#13294b]">
            {editingId ? 'Edit Author Profile' : 'Add Author'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Author Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Dr. Ananya Verma"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Author Role / Profile
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g., Academic Director & Career Counsellor"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">Author Image</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="text-xs font-semibold text-[#13294b] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Avatar'}</span>
            </button>
          </div>
          <input
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://... or upload image"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#13294b]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Author Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short credentials and academic background..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
          />
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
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
          disabled={saving}
          className="w-full py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Author' : 'Add Author'}</span>
        </button>
      </form>

      {/* Authors List */}
      <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-200">
          <h2 className="text-base font-bold text-[#13294b]">Authors ({authors.length})</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading authors...</div>
        ) : authors.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">No authors added yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {authors.map((author) => (
              <div
                key={author.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {author.avatar_url ? (
                    <img
                      src={author.avatar_url}
                      alt={author.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#13294b] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {author.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-slate-900">{author.name}</p>
                      <span className="text-xs text-slate-500 tabular-nums">
                        ({author.postCount || 0} blogs)
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#1a315b]">{author.role}</p>
                    {author.bio && <p className="text-xs text-slate-600 line-clamp-2">{author.bio}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(author.id);
                      setName(author.name);
                      setRole(author.role || '');
                      setAvatarUrl(author.avatar_url || '');
                      setBio(author.bio || '');
                    }}
                    className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                    title="Edit author"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={(author.postCount || 0) > 0}
                    onClick={() => handleDelete(author)}
                    title={
                      (author.postCount || 0) > 0
                        ? 'Reassign existing blogs before deleting this author'
                        : 'Delete author'
                    }
                    className="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

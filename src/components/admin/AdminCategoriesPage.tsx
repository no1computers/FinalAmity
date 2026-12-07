import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { BlogCategory } from '../../data/blogData';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { slugifyTitle } from '../../utils/seoScore';
import { useAdminAuth } from './AdminAuthContext';

export const AdminCategoriesPage: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/categories');
      const data = await safeParseJsonResponse<{ ok?: boolean; categories?: BlogCategory[] }>(res);
      if (data?.ok && Array.isArray(data.categories)) setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setSlugTouched(false);
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim()) {
      setFeedback({ type: 'err', msg: 'Category name is required.' });
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/categories/${encodeURIComponent(editingId)}`
        : '/api/admin/categories';
      const res = await authFetch(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: (slug.trim() || slugifyTitle(name)).toLowerCase(),
          description: description.trim(),
        }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Could not save category.' });
        return;
      }
      setFeedback({
        type: 'ok',
        msg: editingId ? 'Category updated.' : 'Category created.',
      });
      resetForm();
      loadCategories();
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while saving category.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: BlogCategory) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/categories/${encodeURIComponent(cat.id)}`, {
        method: 'DELETE',
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Cannot delete category while in use.' });
        return;
      }
      setFeedback({ type: 'ok', msg: `Deleted "${cat.name}".` });
      loadCategories();
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while deleting category.' });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#13294b]">
            {editingId ? 'Edit Category' : 'Add Category'}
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
          <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              if (!slugTouched) setSlug(slugifyTitle(val));
            }}
            placeholder="e.g., MBA & Management"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#13294b]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Category Slug *</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugifyTitle(e.target.value));
            }}
            placeholder="mba-management"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#13294b]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short SEO description for this category archive page..."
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
          <span>{saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}</span>
        </button>
      </form>

      {/* Categories List */}
      <div className="lg:col-span-8 bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#13294b]">
            Existing Categories ({categories.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">No categories configured yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-slate-900">{cat.name}</p>
                    <span className="text-xs text-slate-500 tabular-nums">
                      ({cat.postCount || 0} blogs)
                    </span>
                  </div>
                  <p className="text-xs font-mono text-emerald-700">
                    /blogs/category/{cat.slug}/
                  </p>
                  {cat.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{cat.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setName(cat.name);
                      setSlug(cat.slug);
                      setSlugTouched(true);
                      setDescription(cat.description || '');
                    }}
                    className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                    title="Edit category"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={(cat.postCount || 0) > 0}
                    onClick={() => handleDelete(cat)}
                    title={
                      (cat.postCount || 0) > 0
                        ? 'Cannot delete category assigned to existing blogs'
                        : 'Delete category'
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

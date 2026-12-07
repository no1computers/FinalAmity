import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Search,
  Edit3,
  Trash2,
  Eye,
  Copy,
  Send,
  Archive,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { BlogCategory, BlogPostRecord, BlogStatus, formatBlogDisplayDate } from '../../data/blogData';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { useAdminAuth } from './AdminAuthContext';

interface AdminBlogsPageProps {
  onNavigate: (to: string) => void;
}

const PAGE_SIZE = 10;

export const AdminBlogsPage: React.FC<AdminBlogsPageProps> = ({ onNavigate }) => {
  const { authFetch } = useAdminAuth();
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BlogStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});
  const [diagnostics, setDiagnostics] = useState<{
    hasSecretKey: boolean;
    publicBlogReadOk: boolean;
    publicStorageReadOk?: boolean;
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [blogsRes, catRes] = await Promise.all([
        authFetch('/api/admin/blogs'),
        authFetch('/api/admin/categories'),
      ]);
      const blogsJson = await safeParseJsonResponse<{
        ok?: boolean;
        posts?: BlogPostRecord[];
        diagnostics?: {
          hasSecretKey: boolean;
          publicBlogReadOk: boolean;
          publicStorageReadOk?: boolean;
        };
        error?: string;
      }>(blogsRes);
      const catJson = await safeParseJsonResponse<{ ok?: boolean; categories?: BlogCategory[] }>(catRes);
      if (blogsJson?.ok && Array.isArray(blogsJson.posts)) {
        setPosts(blogsJson.posts);
        if (blogsJson.diagnostics) setDiagnostics(blogsJson.diagnostics);
      } else if (!blogsRes.ok) {
        setFeedback({ type: 'err', msg: blogsJson?.error || 'Could not load blog posts.' });
      }
      if (catJson?.ok && Array.isArray(catJson.categories)) setCategories(catJson.categories);
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while loading blog list.' });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const text = `${p.title} ${p.slug} ${p.author_name || ''} ${p.category_name || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [posts, statusFilter, categoryFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleQuickStatus = async (post: BlogPostRecord, nextStatus: 'published' | 'draft') => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/blogs/${encodeURIComponent(post.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          featured_image_url: post.featured_image_url,
          meta_title: post.meta_title,
          meta_description: post.meta_description,
          focus_keyword: post.focus_keyword,
          canonical_url: post.canonical_url,
          status: nextStatus,
          category_id: post.category_id,
          author_id: post.author_id,
          tags: post.tags,
          faqs: post.faqs,
          featured_image_alt: post.featured_image_alt,
          featured_image_title: post.featured_image_title,
          primary_keyword: post.primary_keyword,
          robots: post.robots,
          og_title: post.og_title,
          og_description: post.og_description,
          og_image: post.og_image,
          cta_enabled: post.cta_enabled,
          cta_title: post.cta_title,
          cta_button_text: post.cta_button_text,
          cta_course: post.cta_course,
        }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string; errors?: string[] }>(res);
      if (res.ok && data?.ok !== false) {
        setFeedback({
          type: 'ok',
          msg:
            nextStatus === 'published'
              ? `"${post.title}" published live.`
              : `"${post.title}" moved to Draft.`,
        });
        loadData();
      } else {
        setFeedback({
          type: 'err',
          msg: data?.errors?.[0] || data?.error || 'Could not update post status.',
        });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while updating post status.' });
    }
  };

  const handleDuplicate = async (post: BlogPostRecord) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/blogs/${encodeURIComponent(post.id)}/duplicate`, {
        method: 'POST',
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (res.ok && data?.ok !== false) {
        setFeedback({ type: 'ok', msg: `Duplicated "${post.title}" as Draft.` });
        loadData();
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not duplicate blog post.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while duplicating blog post.' });
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/blogs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (res.ok && data?.ok !== false) {
        setDeleteId(null);
        setFeedback({ type: 'ok', msg: 'Blog post deleted permanently from Supabase.' });
        loadData();
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Failed to delete blog post.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while deleting blog post.' });
    }
  };

  const statusLabelClass = (st: BlogStatus) => {
    if (st === 'published') return 'text-emerald-700 font-semibold';
    if (st === 'pending') return 'text-amber-700 font-semibold';
    if (st === 'scheduled') return 'text-blue-700 font-semibold';
    return 'text-slate-600 font-semibold';
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, slug, author..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#13294b]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | BlogStatus);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Statuses ({posts.length})</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending Review</option>
            <option value="scheduled">Scheduled</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/admin/blog-editor')}
          className="px-4 py-2 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Blog</span>
        </button>
      </div>

      {diagnostics &&
        (!diagnostics.publicBlogReadOk || diagnostics.publicStorageReadOk === false) && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Live Sync Notice:</strong> Supabase RLS is currently blocking public reads for published blogs or storage images. Run the SQL Migration in Settings or set{' '}
                <code>SUPABASE_API_KEY</code>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/settings')}
              className="px-3 py-1.5 rounded-lg bg-amber-800 hover:bg-amber-900 text-white font-semibold cursor-pointer shrink-0"
            >
              Fix in Settings
            </button>
          </div>
        )}

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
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

      {/* Table / List */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading blogs...</div>
        ) : paged.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-slate-600">No blog posts match the selected filters.</p>
            <button
              type="button"
              onClick={() => onNavigate('/admin/blog-editor')}
              className="px-4 py-2 rounded-lg bg-[#13294b] text-white text-xs font-semibold cursor-pointer"
            >
              Create Blog Post
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-gray-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paged.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-[230px]">
                        {post.featured_image_url?.trim() && !failedThumbIds[post.id] ? (
                          <img
                            src={post.featured_image_url}
                            alt={post.featured_image_alt || post.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbIds((prev) => ({ ...prev, [post.id]: true }))
                            }
                            className="w-12 h-10 rounded object-cover border border-gray-200 shrink-0 bg-slate-100"
                          />
                        ) : (
                          <div
                            className="w-12 h-10 rounded border border-gray-200 shrink-0 bg-[#13294b]/5 text-[#13294b] flex items-center justify-center"
                            title="No featured image"
                          >
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 line-clamp-1">{post.title}</p>
                          <p className="text-xs text-slate-500 font-mono truncate">
                            /blogs/{post.slug}/
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                      {post.category_name || 'Uncategorized'}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                      {post.author_name || 'Editorial Team'}
                    </td>

                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      <span className={statusLabelClass(post.status)}>
                        {post.status === 'pending'
                          ? 'Pending Review'
                          : post.status === 'scheduled'
                          ? 'Scheduled'
                          : post.status === 'published'
                          ? 'Published'
                          : 'Draft'}
                      </span>
                      {post.status === 'scheduled' && post.scheduled_at && (
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {new Date(post.scheduled_at).toLocaleString()}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      <p>Pub: {formatBlogDisplayDate(post.published_at)}</p>
                      <p>Upd: {formatBlogDisplayDate(post.updated_at)}</p>
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {post.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => onNavigate(`/blogs/${post.slug}/`)}
                            title="Preview live article"
                            className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onNavigate(`/admin/blog-editor/${post.id}`)}
                          title="Edit blog"
                          className="p-1.5 rounded-md bg-[#13294b] text-white hover:bg-[#1a315b] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickStatus(post, post.status === 'published' ? 'draft' : 'published')}
                          title={post.status === 'published' ? 'Unpublish to Draft' : 'Publish Now'}
                          className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                        >
                          {post.status === 'published' ? (
                            <Archive className="w-4 h-4" />
                          ) : (
                            <Send className="w-4 h-4 text-emerald-700" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(post)}
                          title="Duplicate as Draft"
                          className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        {deleteId === post.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(post.id)}
                              className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(null)}
                              className="px-2 py-1 rounded border border-gray-300 text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteId(post.id)}
                            title="Delete blog"
                            className="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setPage(pg)}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  pg === page
                    ? 'bg-[#13294b] text-white'
                    : 'bg-white border border-gray-300 text-slate-700'
                }`}
              >
                {pg}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

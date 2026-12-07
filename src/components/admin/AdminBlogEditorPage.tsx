import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Save,
  Hourglass,
  FileText,
  Heading,
  Image as ImageIcon,
  PenTool,
  Search,
  Link2,
  Calendar,
  Folder,
  Tag,
  User,
  ListOrdered,
  Zap,
  Clock,
  UploadCloud,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ListTree,
  X,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import {
  BlogAuthor,
  BlogCategory,
  BlogFaqItem,
  BlogPostRecord,
  BlogStatus,
  MediaAsset,
  estimateReadTime,
  extractTocHeadings,
  formatBlogDisplayDate,
} from '../../data/blogData';
import { safeParseJsonResponse, uploadCmsImageFile } from '../../utils/imageUpload';
import { UNIVERSITY_BRAND } from '../../utils/universityConfig';
import { analyzeBlogOnPageSeo, slugifyTitle } from '../../utils/seoScore';
import { RichTextEditor } from '../RichTextEditor';
import { RichBlogContent } from '../RichBlogContent';
import { BlogLeadFormCard } from '../BlogLeadFormCard';
import { AdminMediaPage } from './AdminMediaPage';
import { useAdminAuth } from './AdminAuthContext';

interface AdminBlogEditorPageProps {
  blogId?: string;
  onNavigate: (to: string) => void;
}

function toLocalDatetimeInput(isoValue?: string | null): string {
  if (!isoValue) return '';
  const dt = new Date(isoValue);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}

export const AdminBlogEditorPage: React.FC<AdminBlogEditorPageProps> = ({
  blogId,
  onNavigate,
}) => {
  const { authFetch } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [existingSlugs, setExistingSlugs] = useState<Array<{ id: string; slug: string }>>([]);

  // Editor state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');

  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [featuredImageAlt, setFeaturedImageAlt] = useState('');
  const [featuredImageTitle, setFeaturedImageTitle] = useState('');
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);

  const [status, setStatus] = useState<BlogStatus>('draft');
  const [lastSavedStatusLabel, setLastSavedStatusLabel] = useState<string>('Not saved yet');
  const [scheduledAt, setScheduledAt] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [faqs, setFaqs] = useState<BlogFaqItem[]>([]);

  // Inline Quick Add Category / Author state
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);

  const [addingAuthor, setAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorRole, setNewAuthorRole] = useState('Academic Advisor');
  const [creatingAuthor, setCreatingAuthor] = useState(false);

  // Per-blog CTA settings
  const [ctaEnabled, setCtaEnabled] = useState(true);
  const [ctaTitle, setCtaTitle] = useState('');
  const [ctaButtonText, setCtaButtonText] = useState('Apply Now');
  const [ctaCourse, setCtaCourse] = useState('');
  const [showCtaAdvanced, setShowCtaAdvanced] = useState(false);

  // SEO & Meta
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [canonicalTouched, setCanonicalTouched] = useState(false);
  const [robots, setRobots] = useState('index, follow');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(false);

  // Upload & Media Picker
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFeedback, setImageFeedback] = useState<{
    type: 'ok' | 'warn' | 'err';
    msg: string;
  } | null>(null);
  const [diagnostics, setDiagnostics] = useState<{
    hasSecretKey: boolean;
    publicBlogReadOk: boolean;
    publicStorageReadOk?: boolean;
  } | null>(null);
  const [featuredPreviewError, setFeaturedPreviewError] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaPickTarget, setMediaPickTarget] = useState<'featured' | 'editor'>('featured');
  const editorInsertCallbackRef = useRef<
    ((url: string, alt: string, title: string) => void) | null
  >(null);
  const featuredFileRef = useRef<HTMLInputElement>(null);
  const faqSectionRef = useRef<HTMLDivElement>(null);
  const scheduleInputRef = useRef<HTMLInputElement>(null);

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [previewFaqIdx, setPreviewFaqIdx] = useState<number | null>(0);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      authFetch('/api/admin/blogs'),
      authFetch('/api/admin/categories'),
      authFetch('/api/admin/authors'),
    ])
      .then(async ([bRes, cRes, aRes]) => {
        if (!active) return;
        const bJson = await safeParseJsonResponse<{
          ok?: boolean;
          posts?: BlogPostRecord[];
          diagnostics?: {
            hasSecretKey: boolean;
            publicBlogReadOk: boolean;
            publicStorageReadOk?: boolean;
          };
          error?: string;
        }>(bRes);
        const cJson = await safeParseJsonResponse<{ ok?: boolean; categories?: BlogCategory[] }>(cRes);
        const aJson = await safeParseJsonResponse<{ ok?: boolean; authors?: BlogAuthor[] }>(aRes);

        if (!bRes.ok || !bJson?.ok) {
          setFeedback({ type: 'err', msg: bJson?.error || 'Could not load blog details from server.' });
        }
        if (bJson?.diagnostics) {
          setDiagnostics(bJson.diagnostics);
        }

        const allPosts = bJson?.posts || [];
        const cats = cJson?.categories || [];
        const auths = aJson?.authors || [];

        setExistingSlugs(allPosts.map((p) => ({ id: p.id, slug: p.slug })));
        setCategories(cats);
        setAuthors(auths);

        if (blogId) {
          const found = allPosts.find((p) => p.id === blogId);
          if (found) {
            setTitle(found.title);
            setSlug(found.slug);
            setSlugTouched(true);
            setExcerpt(found.excerpt || '');
            setContent(found.content || '');
            setFeaturedImageUrl(found.featured_image_url || '');
            setFeaturedImageAlt(found.featured_image_alt || '');
            setFeaturedImageTitle(found.featured_image_title || '');
            setStatus(found.status);
            setLastSavedStatusLabel(
              found.status === 'published'
                ? 'Published'
                : found.status === 'pending'
                ? 'Pending Review'
                : found.status === 'scheduled'
                ? 'Scheduled'
                : 'Draft saved'
            );
            setScheduledAt(toLocalDatetimeInput(found.scheduled_at));
            setCategoryId(found.category_id || '');
            setAuthorId(found.author_id || '');
            setTags(found.tags || []);
            setFaqs(found.faqs || []);
            setCtaEnabled(found.cta_enabled ?? true);
            setCtaTitle(found.cta_title || '');
            setCtaButtonText(found.cta_button_text || 'Apply Now');
            setCtaCourse(found.cta_course || '');
            setMetaTitle(found.meta_title || '');
            setMetaDescription(found.meta_description || '');
            setFocusKeyword(found.focus_keyword || '');
            setPrimaryKeyword(found.primary_keyword || found.focus_keyword || '');
            setCanonicalUrl(found.canonical_url || `${origin}/blogs/${found.slug}/`);
            setCanonicalTouched(Boolean(found.canonical_url));
            setRobots(found.robots || 'index, follow');
            setOgTitle(found.og_title || '');
            setOgDescription(found.og_description || '');
            setOgImage(found.og_image || '');
          }
        } else {
          setLastSavedStatusLabel('Not saved yet');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [blogId, authFetch, origin]);

  const slugDuplicate = useMemo(() => {
    const clean = slug.trim().toLowerCase();
    if (!clean) return false;
    return existingSlugs.some((item) => item.slug === clean && item.id !== blogId);
  }, [slug, existingSlugs, blogId]);

  const seoAudit = useMemo(
    () =>
      analyzeBlogOnPageSeo({
        title,
        slug,
        metaTitle,
        metaDescription,
        focusKeyword,
        primaryKeyword,
        featuredImageUrl,
        featuredImageAlt,
        excerpt,
        content,
        canonicalUrl: canonicalUrl || (slug ? `${origin}/blogs/${slug}/` : ''),
      }),
    [
      title,
      slug,
      metaTitle,
      metaDescription,
      focusKeyword,
      primaryKeyword,
      featuredImageUrl,
      featuredImageAlt,
      excerpt,
      content,
      canonicalUrl,
      origin,
    ]
  );

  const tocHeadings = useMemo(() => extractTocHeadings(content), [content]);

  const uploadFeaturedFile = async (file: File) => {
    setFeedback(null);
    setImageFeedback(null);
    setUploadingImage(true);
    try {
      const result = await uploadCmsImageFile(authFetch, file, {
        title: featuredImageTitle || title || 'Featured Image',
        altText: featuredImageAlt || title || 'Featured Image',
      });
      if (!result.ok || !result.url) {
        const msg = result.error || 'Image upload failed.';
        setImageFeedback({ type: 'err', msg });
        setFeedback({ type: 'err', msg });
        return;
      }
      setFeaturedPreviewError(false);
      setFeaturedImageUrl(result.url);
      if (!featuredImageAlt && result.asset?.alt_text) {
        setFeaturedImageAlt(result.asset.alt_text);
      }
      if (!featuredImageTitle && result.asset?.title) {
        setFeaturedImageTitle(result.asset.title);
      }
      setImageFeedback(
        result.fallbackStorage === 'local'
          ? {
              type: 'warn',
              msg: 'Image saved in temporary server storage because this host is missing SUPABASE_API_KEY (sb_secret_...) or Storage RLS policies. Run the SQL Migration in Settings or set the secret key so uploads survive restarts.',
            }
          : { type: 'ok', msg: 'Featured image uploaded & ready.' }
      );
    } finally {
      setUploadingImage(false);
      if (featuredFileRef.current) featuredFileRef.current.value = '';
    }
  };

  const handleQuickAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setCreatingCategory(true);
    try {
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmed,
          slug: slugifyTitle(trimmed),
          description: `${trimmed} articles for ${UNIVERSITY_BRAND.universityName}`,
        }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; category?: BlogCategory; error?: string }>(res);
      if (res.ok && data?.ok && data.category) {
        setCategories((prev) => [...prev, data.category!]);
        setCategoryId(data.category.id);
        setNewCategoryName('');
        setAddingCategory(false);
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not create category.' });
      }
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleQuickAddAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newAuthorName.trim();
    if (!trimmedName) return;
    setCreatingAuthor(true);
    try {
      const res = await authFetch('/api/admin/authors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          role: newAuthorRole.trim() || 'Academic Advisor',
        }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; author?: BlogAuthor; error?: string }>(res);
      if (res.ok && data?.ok && data.author) {
        setAuthors((prev) => [...prev, data.author!]);
        setAuthorId(data.author.id);
        setNewAuthorName('');
        setAddingAuthor(false);
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not add author.' });
      }
    } finally {
      setCreatingAuthor(false);
    }
  };

  const addTagToken = (raw: string) => {
    const clean = raw.replace(/,/g, '').trim();
    if (clean && !tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const handleSave = async (targetStatus: BlogStatus) => {
    setFeedback(null);

    if (title.trim().length < 5) {
      setFeedback({ type: 'err', msg: 'Blog Title (H1) must be at least 5 characters.' });
      return;
    }
    if (excerpt.trim().length < 15) {
      setFeedback({ type: 'err', msg: 'Short Description / Excerpt must be at least 15 characters.' });
      return;
    }
    if (!content.trim() || content.trim().length < 30) {
      setFeedback({ type: 'err', msg: 'Blog content must be at least 30 characters.' });
      return;
    }
    if (slugDuplicate) {
      setFeedback({
        type: 'err',
        msg: 'This URL slug is already in use. Please enter a unique slug.',
      });
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledAt) {
      setStatus('scheduled');
      setFeedback({
        type: 'err',
        msg: 'Please pick a future publish date and time in Publish Settings to schedule.',
      });
      setTimeout(() => scheduleInputRef.current?.focus(), 80);
      return;
    }

    setSaving(true);
    try {
      const finalSlug = slug.trim() || slugifyTitle(title);
      const finalCanonical =
        canonicalUrl.trim() || (finalSlug ? `${origin}/blogs/${finalSlug}/` : '');

      const endpoint = blogId ? `/api/blogs/${encodeURIComponent(blogId)}` : '/api/blogs';
      const res = await authFetch(endpoint, {
        method: blogId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: finalSlug,
          excerpt: excerpt.trim(),
          content,
          featured_image_url: featuredImageUrl.trim(),
          featured_image_alt: featuredImageAlt.trim(),
          featured_image_title: featuredImageTitle.trim(),
          meta_title: (metaTitle || title).trim().slice(0, 100),
          meta_description: (metaDescription || excerpt).trim().slice(0, 250),
          focus_keyword: focusKeyword.trim(),
          primary_keyword: primaryKeyword.trim() || focusKeyword.trim(),
          canonical_url: finalCanonical,
          robots,
          og_title: ogTitle.trim(),
          og_description: ogDescription.trim(),
          og_image: ogImage.trim(),
          status: targetStatus,
          scheduled_at:
            targetStatus === 'scheduled' && scheduledAt ? new Date(scheduledAt).toISOString() : null,
          category_id: categoryId || null,
          author_id: authorId || null,
          tags,
          faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
          cta_enabled: ctaEnabled,
          cta_title: ctaTitle.trim(),
          cta_button_text: ctaButtonText.trim() || 'Apply Now',
          cta_course: ctaCourse.trim(),
        }),
      });

      const data = await safeParseJsonResponse<{
        ok?: boolean;
        post?: BlogPostRecord;
        error?: string;
        errors?: Record<string, string>;
      }>(res);

      if (!res.ok || !data?.ok) {
        const firstErr = data?.errors ? Object.values(data.errors)[0] : '';
        setFeedback({
          type: 'err',
          msg: firstErr || data?.error || `Could not save blog post (HTTP ${res.status}).`,
        });
        return;
      }

      if (data.post?.slug) {
        setSlug(data.post.slug);
      }
      setStatus(targetStatus);
      setLastSavedStatusLabel(
        targetStatus === 'published'
          ? 'Published'
          : targetStatus === 'pending'
          ? 'Pending Review'
          : targetStatus === 'scheduled'
          ? 'Scheduled'
          : 'Draft saved'
      );
      setFeedback({
        type: 'ok',
        msg:
          targetStatus === 'published'
            ? 'Blog published live to Supabase & Sitemap updated!'
            : targetStatus === 'pending'
            ? 'Blog submitted for review.'
            : targetStatus === 'scheduled'
            ? 'Blog scheduled for automatic publishing.'
            : 'Draft saved safely to Supabase.',
      });

      if (!blogId && data.post?.id) {
        onNavigate(`/admin/blog-editor/${data.post.id}`);
      }
    } catch {
      setFeedback({
        type: 'err',
        msg: 'Network or server error while saving the blog post. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading editor...</div>;
  }

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedAuthor = authors.find((a) => a.id === authorId);
  const metaTitlePct = Math.min(100, Math.round((metaTitle.length / 60) * 100));
  const metaDescPct = Math.min(100, Math.round((metaDescription.length / 250) * 100));

  return (
    <div className="space-y-5 pb-14">
      {/* Secondary Sub-Header matching Screenshots 1-5 */}
      <div className="-mx-4 sm:-mx-6 -mt-4 sm:-mt-6 px-4 sm:px-6 py-3 bg-[#f4f6f9] border-b border-gray-200/80 sticky top-[61px] z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/admin/blogs')}
            className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Blogs</span>
          </button>
          <span className="text-xs text-slate-400 font-medium">{lastSavedStatusLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === 'published' && slug.trim() && (
            <a
              href={`/blogs/${slug.trim()}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg border border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Live Blog</span>
            </a>
          )}

          {previewMode && (
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="px-3.5 py-2 rounded-lg border border-emerald-500 bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Back to Editor</span>
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-2xs"
          >
            <FileText className="w-4 h-4 text-slate-700" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('pending')}
            className="px-3.5 py-2 rounded-lg border border-amber-400 bg-white hover:bg-amber-50 text-amber-600 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-2xs"
          >
            <Hourglass className="w-4 h-4" />
            <span>Submit for Review</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Publish</span>
          </button>
        </div>
      </div>

      {diagnostics &&
        (!diagnostics.publicBlogReadOk || diagnostics.publicStorageReadOk === false) && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Live Hosting Sync Notice:</strong> Supabase RLS is currently blocking public reads for published blogs or storage images. Run the SQL Migration in Settings or set{' '}
                <code>SUPABASE_API_KEY</code> (<code>sb_secret_...</code>) on your server.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/settings')}
              className="px-3 py-1.5 rounded-lg bg-amber-800 hover:bg-amber-900 text-white font-semibold cursor-pointer shrink-0"
            >
              Open Settings &amp; SQL
            </button>
          </div>
        )}

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
          {feedback.type === 'ok' && status === 'published' && slug.trim() && (
            <a
              href={`/blogs/${slug.trim()}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold underline inline-flex items-center gap-1"
            >
              <span>Open Live Post</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {previewMode ? (
        /* Full Public Article Preview */
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-10 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100 text-xs text-slate-500">
            <span>
              <strong>Article Preview</strong> · {UNIVERSITY_BRAND.universityName}
            </span>
            <span className="uppercase font-semibold">Status: {status}</span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#13294b]">
                {selectedCategory?.name || 'Uncategorized'}
              </span>
              <span>·</span>
              <span>{estimateReadTime(content, excerpt)}</span>
              <span>·</span>
              <span>By {selectedAuthor?.name || UNIVERSITY_BRAND.shortName}</span>
              <span>·</span>
              <span>{formatBlogDisplayDate(new Date().toISOString())}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#13294b]">
              {title || 'Untitled Blog Article'}
            </h1>
            {excerpt && <p className="text-base text-slate-600">{excerpt}</p>}
          </div>

          {featuredImageUrl && (
            <div className="aspect-[1200/628] rounded-xl overflow-hidden border border-gray-200">
              <img
                src={featuredImageUrl}
                alt={featuredImageAlt || title}
                title={featuredImageTitle || title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {tocHeadings.length > 0 && (
            <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-[#13294b] flex items-center gap-1.5">
                <ListTree className="w-4 h-4" />
                <span>Table of Contents</span>
              </p>
              <div className="space-y-1">
                {tocHeadings.map((h) => (
                  <p
                    key={h.id}
                    className={`text-xs text-slate-700 ${
                      h.level === 3 ? 'pl-3' : h.level === 4 ? 'pl-6' : 'font-medium'
                    }`}
                  >
                    {h.text}
                  </p>
                ))}
              </div>
            </div>
          )}

          <RichBlogContent
            content={content}
            blogTitle={title}
            blogSlug={slug}
            defaultCourse={ctaCourse || focusKeyword}
          />

          {faqs.filter((f) => f.question.trim()).length > 0 && (
            <div className="border border-gray-200 rounded-xl p-5 space-y-2">
              <h3 className="text-base font-bold text-[#13294b]">Frequently Asked Questions</h3>
              {faqs.map((faq, idx) => (
                <div key={idx} className="border-t border-gray-100 pt-2">
                  <button
                    type="button"
                    onClick={() => setPreviewFaqIdx(previewFaqIdx === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#13294b] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {previewFaqIdx === idx && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {ctaEnabled &&
            !/data-cms-block\s*=\s*["']lead-form["']/i.test(content || '') && (
            <BlogLeadFormCard
              title={ctaTitle || ctaCourse || 'Apply Now'}
              buttonText={ctaButtonText || 'Apply Now'}
              defaultCourse={ctaCourse || focusKeyword}
              source="blog_inline_form"
              sourceType="blog"
              sourceBlogTitle={title}
              sourceBlogSlug={slug}
              formName="Blog Bottom Apply Now Form"
            />
          )}
        </div>
      ) : (
        /* Two-Column CMS Blog Editor matching Reference Screenshots 1-5 */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (8 Cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Card 1: Blog Title & Excerpt */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
                <Heading className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">Blog Title &amp; Excerpt</h2>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs sm:text-sm font-semibold text-slate-800">
                      Blog Title (H1) <span className="text-[#dc2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {title.length}/70
                    </span>
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setTitle(nextTitle);
                      const nextSlug = slugTouched ? slug : slugifyTitle(nextTitle);
                      setSlug(nextSlug);
                      if (!metaTitle) setMetaTitle(nextTitle.slice(0, 60));
                      if (!canonicalTouched && nextSlug) {
                        setCanonicalUrl(`${origin}/blogs/${nextSlug}/`);
                      }
                    }}
                    placeholder="Enter blog title (displays as H1 on page)"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                  <p className="text-xs text-slate-500 mt-1.5">
                    This will be rendered as the main <strong>H1</strong> heading on the blog page.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs sm:text-sm font-semibold text-slate-800">
                      Short Description / Excerpt <span className="text-[#dc2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {excerpt.length}/250
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="A brief summary shown in blog listing and meta description..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                </div>
              </div>
            </section>

            {/* Card 2: Feature Image */}
            <section
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) uploadFeaturedFile(f);
              }}
              className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                  <h2 className="text-[15px] font-bold text-slate-900">Feature Image</h2>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickTarget('featured');
                      setMediaModalOpen(true);
                    }}
                    className="text-slate-600 hover:text-slate-900 font-medium underline cursor-pointer"
                  >
                    Media Library
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setShowImageUrlInput((v) => !v)}
                    className="text-slate-600 hover:text-slate-900 font-medium underline cursor-pointer"
                  >
                    {showImageUrlInput ? 'Hide URL' : 'Paste URL'}
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <input
                  ref={featuredFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFeaturedFile(f);
                  }}
                  className="hidden"
                />

                {imageFeedback && (
                  <div
                    className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                      imageFeedback.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : imageFeedback.type === 'warn'
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {imageFeedback.type === 'ok' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{imageFeedback.msg}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageFeedback(null)}
                      className="font-semibold underline cursor-pointer shrink-0"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {featuredImageUrl ? (
                  <div className="space-y-2">
                    <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-slate-50 max-h-60">
                      {featuredPreviewError ? (
                        <div className="w-full h-44 flex flex-col items-center justify-center text-xs text-slate-500 px-4 text-center">
                          <AlertCircle className="w-5 h-5 text-amber-500 mb-1" />
                          <span>Image preview could not be loaded from this URL. Check URL or upload a new image.</span>
                        </div>
                      ) : (
                        <img
                          src={featuredImageUrl}
                          alt={featuredImageAlt || 'Featured image preview'}
                          referrerPolicy="no-referrer"
                          onError={() => setFeaturedPreviewError(true)}
                          className="w-full h-56 object-cover"
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => featuredFileRef.current?.click()}
                        className="font-semibold text-[#dc2626] hover:underline cursor-pointer"
                      >
                        {uploadingImage ? 'Uploading & Optimizing...' : 'Replace image'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFeaturedImageUrl('');
                          setFeaturedPreviewError(false);
                          setImageFeedback(null);
                        }}
                        className="text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        Remove image
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => featuredFileRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl px-6 py-9 text-center cursor-pointer transition-colors ${
                      dragOver
                        ? 'border-[#dc2626] bg-red-50/40'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-10 h-10 text-[#dc2626] animate-spin mx-auto mb-2" />
                    ) : (
                      <UploadCloud className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                    )}
                    <p className="text-sm text-slate-700 font-medium">
                      {uploadingImage ? 'Uploading & optimizing image...' : (
                        <>
                          Drag &amp; drop image or{' '}
                          <span className="text-[#dc2626] font-semibold">browse</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      JPG, PNG, WEBP, GIF · Auto-optimized under 5MB · Recommended 1200×628px (Optional)
                    </p>
                  </div>
                )}

                {showImageUrlInput && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={featuredImageUrl}
                      onChange={(e) => {
                        setFeaturedPreviewError(false);
                        setFeaturedImageUrl(e.target.value);
                      }}
                      placeholder="https://... or /blog-images/..."
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#dc2626]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                      Image Alt Text <span className="text-slate-400 font-normal">(SEO when image set)</span>
                    </label>
                    <input
                      type="text"
                      value={featuredImageAlt}
                      onChange={(e) => setFeaturedImageAlt(e.target.value)}
                      placeholder="Describe the image for SEO & accessibility"
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                      Image Title <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={featuredImageTitle}
                      onChange={(e) => setFeaturedImageTitle(e.target.value)}
                      placeholder="Image title attribute"
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3: Blog Content */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PenTool className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                  <h2 className="text-[15px] font-bold text-slate-900">Blog Content</h2>
                </div>
                <span className="text-xs text-slate-500 tabular-nums">
                  {tocHeadings.length} {tocHeadings.length === 1 ? 'heading' : 'headings'}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  defaultCourse={ctaCourse || focusKeyword}
                  onTogglePreview={() => setPreviewMode((v) => !v)}
                  onUploadImageFile={(file) => uploadCmsImageFile(authFetch, file)}
                  onInsertFaqClick={() => {
                    if (faqs.length === 0) {
                      setFaqs([{ question: '', answer: '' }]);
                    }
                    setTimeout(() => {
                      faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 60);
                  }}
                  onOpenMediaPicker={(cb) => {
                    editorInsertCallbackRef.current = cb;
                    setMediaPickTarget('editor');
                    setMediaModalOpen(true);
                  }}
                />
              </div>
            </section>

            {/* Card 4: FAQ Builder */}
            <section
              ref={faqSectionRef}
              id="faq-builder-card"
              className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-bold text-slate-900">
                    FAQ Builder (Schema Ready)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Rendered as accordion + FAQPage JSON-LD schema on the live blog page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFaqs((prev) => [...prev, { question: '', answer: '' }])}
                  className="px-3 py-1.5 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              </div>

              <div className="p-6">
                {faqs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No FAQs added yet. Click &ldquo;Add FAQ&rdquo; or use the FAQ Block button in the editor toolbar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-gray-200 bg-slate-50 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">FAQ #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...faqs];
                            next[idx] = { ...next[idx], question: e.target.value };
                            setFaqs(next);
                          }}
                          placeholder="Question"
                          className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                        />
                        <textarea
                          rows={2}
                          value={faq.answer}
                          onChange={(e) => {
                            const next = [...faqs];
                            next[idx] = { ...next[idx], answer: e.target.value };
                            setFaqs(next);
                          }}
                          placeholder="Answer"
                          className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (4 Cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Right Card 1: SEO & Meta */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                  <h2 className="text-[15px] font-bold text-slate-900">SEO &amp; Meta</h2>
                </div>
                <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                  {seoAudit.score}/100
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-800">
                      Meta Title <span className="text-[#dc2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {metaTitle.length}/60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder="SEO title (60 chars ideal)"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                  <div className="w-full h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        metaTitle.length > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${metaTitlePct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    60 characters ideal for Google display.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-800">
                      Meta Description <span className="text-[#dc2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {metaDescription.length}/250
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder="200–250 chars. Used in search results & blog listing."
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                  <div className="w-full h-1 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        metaDescription.length > 250 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${metaDescPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Focus Keyword <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="e.g. online MBA course 2025"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Primary Keyword <span className="text-slate-400 font-normal">(SEO Analytics)</span>
                  </label>
                  <input
                    type="text"
                    value={primaryKeyword}
                    onChange={(e) => setPrimaryKeyword(e.target.value)}
                    placeholder="Primary target keyword"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                  />
                </div>

                {/* Collapsible Technical SEO, SERP & OG panel */}
                <div className="pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedSeo((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <span>SERP Preview, Canonical, Robots &amp; Open Graph</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        showAdvancedSeo ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAdvancedSeo && (
                    <div className="mt-3 space-y-3 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 border border-gray-200 space-y-1">
                        <p className="text-[11px] font-mono text-emerald-700 truncate">
                          {canonicalUrl || `${origin}/blogs/${slug || 'post-slug'}/`}
                        </p>
                        <p className="text-sm font-semibold text-[#1a0dab] line-clamp-1">
                          {metaTitle || title || 'SEO Title Preview'} |{' '}
                          {UNIVERSITY_BRAND.universityName}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {metaDescription || excerpt || 'Meta description snippet appears here.'}
                        </p>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Canonical URL
                        </label>
                        <input
                          type="text"
                          value={canonicalUrl}
                          onChange={(e) => {
                            setCanonicalTouched(true);
                            setCanonicalUrl(e.target.value);
                          }}
                          className="w-full border border-gray-200 rounded-lg px-3 py-1.5 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Robots Meta
                        </label>
                        <select
                          value={robots}
                          onChange={(e) => setRobots(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-1.5 bg-white"
                        >
                          <option value="index, follow">index, follow</option>
                          <option value="noindex, nofollow">noindex, nofollow</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Open Graph Title
                        </label>
                        <input
                          type="text"
                          value={ogTitle}
                          onChange={(e) => setOgTitle(e.target.value)}
                          placeholder="Optional social share title"
                          className="w-full border border-gray-200 rounded-lg px-3 py-1.5"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Open Graph Description
                        </label>
                        <textarea
                          rows={2}
                          value={ogDescription}
                          onChange={(e) => setOgDescription(e.target.value)}
                          placeholder="Optional social share description"
                          className="w-full border border-gray-200 rounded-lg px-3 py-1.5"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Open Graph Image URL
                        </label>
                        <input
                          type="text"
                          value={ogImage}
                          onChange={(e) => setOgImage(e.target.value)}
                          placeholder="Defaults to Featured Image"
                          className="w-full border border-gray-200 rounded-lg px-3 py-1.5"
                        />
                      </div>

                      <ul className="space-y-1.5 pt-2 border-t border-gray-100">
                        {seoAudit.checks.map((chk) => (
                          <li key={chk.id} className="flex items-start gap-2 text-xs">
                            {chk.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <p
                                className={
                                  chk.passed ? 'text-slate-700' : 'font-semibold text-amber-900'
                                }
                              >
                                {chk.label}
                              </p>
                              {!chk.passed && (
                                <p className="text-[11px] text-slate-500">{chk.hint}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Right Card 2: URL Slug */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                  <h2 className="text-[15px] font-bold text-slate-900">URL Slug</h2>
                </div>
                {slugDuplicate && (
                  <span className="text-[11px] text-red-600 font-semibold">Duplicate slug</span>
                )}
              </div>

              <div className="p-5 space-y-2">
                <label className="block text-xs font-semibold text-slate-800">Slug</label>
                <div className="flex items-stretch border border-gray-200 rounded-xl overflow-hidden focus-within:border-[#dc2626]">
                  <span className="bg-slate-50 px-3 py-2.5 text-xs sm:text-sm text-slate-500 border-r border-gray-200 shrink-0 flex items-center">
                    /blogs/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      const next = slugifyTitle(e.target.value);
                      setSlugTouched(true);
                      setSlug(next);
                      if (!canonicalTouched && next) {
                        setCanonicalUrl(`${origin}/blogs/${next}/`);
                      }
                    }}
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Lowercase, hyphens only. Auto-generated from title.
                </p>
              </div>
            </section>

            {/* Right Card 3: Publish Settings */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">Publish Settings</h2>
              </div>

              <div className="p-5 space-y-3">
                <label className="block text-xs font-semibold text-slate-800">Publish Status</label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'draft', label: 'Draft' },
                      { key: 'pending', label: 'Pending' },
                      { key: 'published', label: 'Published' },
                      { key: 'scheduled', label: 'Scheduled' },
                    ] as Array<{ key: BlogStatus; label: string }>
                  ).map((opt) => {
                    const active = status === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setStatus(opt.key)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-gray-200 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {status === 'scheduled' && (
                  <div className="pt-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Publish Date &amp; Time *
                    </label>
                    <input
                      ref={scheduleInputRef}
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Right Card 4: Categories * */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <Folder className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">
                  Categories <span className="text-[#dc2626]">*</span>
                </h2>
              </div>

              <div className="p-5 space-y-2.5">
                {categories.map((cat) => {
                  const checked = categoryId === cat.id;
                  return (
                    <label
                      key={cat.id}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#dc2626]/50 bg-red-50/30 text-slate-900 font-medium'
                          : 'border-gray-200 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setCategoryId(checked ? '' : cat.id)}
                        className="w-4 h-4 rounded accent-[#dc2626] cursor-pointer"
                      />
                      <span>{cat.name}</span>
                    </label>
                  );
                })}

                {addingCategory ? (
                  <form onSubmit={handleQuickAddCategory} className="pt-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category name"
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#dc2626]"
                      autoFocus
                    />
                    <button
                      type="submit"
                      disabled={creatingCategory}
                      className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white text-xs font-semibold cursor-pointer"
                    >
                      {creatingCategory ? '...' : 'Add'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingCategory(false)}
                      className="text-xs text-slate-500 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingCategory(true)}
                    className="pt-1 text-xs font-semibold text-[#dc2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add new category</span>
                  </button>
                )}
              </div>
            </section>

            {/* Right Card 5: Tags (Optional) */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">
                  Tags <span className="text-slate-400 font-normal">(Optional)</span>
                </h2>
              </div>

              <div className="p-5 space-y-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.includes(',')) {
                      addTagToken(val);
                    } else {
                      setTagInput(val);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTagToken(tagInput);
                    }
                  }}
                  placeholder="Type tag and press Enter"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
                />
                <p className="text-xs text-slate-500">Press Enter or comma after each tag.</p>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 border border-gray-200 rounded-lg text-slate-700"
                      >
                        {t}
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((item) => item !== t))}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Right Card 6: Author */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <User className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">Author</h2>
              </div>

              <div className="p-5 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Select Author
                  </label>
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:border-[#dc2626]"
                  >
                    <option value="">— Select Author —</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role})
                      </option>
                    ))}
                  </select>
                </div>

                {addingAuthor ? (
                  <form onSubmit={handleQuickAddAuthor} className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="Author name"
                      className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#dc2626]"
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newAuthorRole}
                        onChange={(e) => setNewAuthorRole(e.target.value)}
                        placeholder="Role (e.g. Career Advisor)"
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#dc2626]"
                      />
                      <button
                        type="submit"
                        disabled={creatingAuthor}
                        className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white text-xs font-semibold cursor-pointer"
                      >
                        {creatingAuthor ? '...' : 'Add'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingAuthor(false)}
                        className="text-xs text-slate-500 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingAuthor(true)}
                    className="text-xs font-semibold text-[#dc2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add new author</span>
                  </button>
                )}
              </div>
            </section>

            {/* Right Card 7: Table of Contents */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#dc2626]" aria-hidden="true" />
                <h2 className="text-[15px] font-bold text-slate-900">Table of Contents</h2>
              </div>

              <div className="p-5">
                {tocHeadings.length === 0 ? (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    TOC will auto-generate from H2/H3/H4 headings in content.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {tocHeadings.map((h) => (
                      <li
                        key={h.id}
                        className={
                          h.level === 3
                            ? 'pl-3 text-slate-600'
                            : h.level === 4
                            ? 'pl-6 text-slate-500'
                            : 'font-semibold text-slate-900'
                        }
                      >
                        {h.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Compact Apply Now Form CTA Options */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs p-4 space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowCtaAdvanced((v) => !v)}
                  className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Apply Now Form CTA Settings</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showCtaAdvanced ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <input
                  type="checkbox"
                  checked={ctaEnabled}
                  onChange={(e) => setCtaEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#dc2626] cursor-pointer"
                  aria-label="Enable Apply Now Lead Form on this blog"
                />
              </div>

              {showCtaAdvanced && ctaEnabled && (
                <div className="pt-2 space-y-2 text-xs">
                  <input
                    type="text"
                    value={ctaTitle}
                    onChange={(e) => setCtaTitle(e.target.value)}
                    placeholder="Form Heading (e.g. MBA)"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                  />
                  <input
                    type="text"
                    value={ctaButtonText}
                    onChange={(e) => setCtaButtonText(e.target.value)}
                    placeholder="Button text (default: Apply Now)"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                  />
                  <select
                    value={ctaCourse}
                    onChange={(e) => setCtaCourse(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white"
                  >
                    <option value="">Auto-detect course from article</option>
                    {UNIVERSITY_BRAND.courses.map((c) => (
                      <option key={c.id} value={c.label}>
                        Preselect: {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* Right Card 8: Full-Width Bottom Action Buttons Stack matching Screenshot 5 */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('published')}
                className="w-full py-3 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60 transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Publish Now</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('scheduled')}
                className="w-full py-3 rounded-xl bg-white hover:bg-slate-50 border border-gray-200 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer disabled:opacity-60"
              >
                <Clock className="w-4 h-4 text-slate-700" aria-hidden="true" />
                <span>Schedule Post</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('draft')}
                className="w-full py-3 rounded-xl bg-white hover:bg-slate-50 border border-gray-200 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer disabled:opacity-60"
              >
                <FileText className="w-4 h-4 text-slate-700" aria-hidden="true" />
                <span>Save as Draft</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Media Library Picker Modal */}
      {mediaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        >
          <div className="bg-slate-50 w-full max-w-4xl rounded-2xl border border-gray-200 max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-[#13294b] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Select Image from Supabase Media Library</h3>
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              <AdminMediaPage
                pickerMode
                onSelectAsset={(asset: MediaAsset) => {
                  if (mediaPickTarget === 'featured') {
                    setFeaturedPreviewError(false);
                    setFeaturedImageUrl(asset.url);
                    if (!featuredImageAlt && asset.alt_text) setFeaturedImageAlt(asset.alt_text);
                    if (!featuredImageTitle && asset.title) setFeaturedImageTitle(asset.title);
                    setImageFeedback({ type: 'ok', msg: 'Featured image selected.' });
                  } else if (editorInsertCallbackRef.current) {
                    editorInsertCallbackRef.current(asset.url, asset.alt_text, asset.title);
                    editorInsertCallbackRef.current = null;
                  }
                  setMediaModalOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

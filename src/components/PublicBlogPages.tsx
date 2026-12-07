import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Clock,
  Calendar,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Share2,
  Copy,
  Check,
  BookOpen,
  ListTree,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import {
  BlogCategory,
  BlogPostRecord,
  CmsSettings,
  estimateReadTime,
  extractTocHeadings,
  formatBlogDisplayDate,
  getCleanBlogExcerpt,
} from '../data/blogData';
import { safeParseJsonResponse } from '../utils/imageUpload';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';
import { RichBlogContent } from './RichBlogContent';
import { BlogLeadFormCard } from './BlogLeadFormCard';
import { BlogLeadContext } from './ApplyModal';
import { Footer } from './Footer';

interface PublicBlogPagesProps {
  pathname: string;
  onNavigate: (to: string) => void;
  onOpenApplyModal: (course?: string, sourceEvent?: 'apply' | 'whatsappModal', blogCtx?: BlogLeadContext) => void;
}

const DEFAULT_SETTINGS: CmsSettings = {
  website_id: UNIVERSITY_BRAND.websiteId,
  default_cta_enabled: true,
  default_cta_title: `Ready to Advance Your Career with ${UNIVERSITY_BRAND.universityName}?`,
  default_cta_subtitle:
    'Speak with an official admission counsellor for fees, Zero-Cost EMI, and eligibility details.',
  default_cta_button_text: 'Apply Now',
  default_cta_course: '',
  default_robots: 'index, follow',
  updated_at: '',
};

const PAGE_SIZE = 6;

export const PublicBlogPages: React.FC<PublicBlogPagesProps> = ({
  pathname,
  onNavigate,
  onOpenApplyModal,
}) => {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [settings, setSettings] = useState<CmsSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [fallbackArticle, setFallbackArticle] = useState<BlogPostRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});
  const [reloadNonce, setReloadNonce] = useState(0);

  const normalizedPath = pathname.replace(/\/+$/, '') || '/blogs';
  const categoryMatch = normalizedPath.match(/^\/blogs\/category\/([a-z0-9-]+)$/i);
  const articleMatch = normalizedPath.match(/^\/(?:blogs|blog)\/([a-z0-9-]+)$/i);

  const activeCategorySlug = categoryMatch ? categoryMatch[1].toLowerCase() : '';
  const activeArticleSlug =
    articleMatch && !categoryMatch ? articleMatch[1].toLowerCase() : '';

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError(false);
      setFallbackArticle(null);
      try {
        const [blogsRes, cfgRes] = await Promise.all([
          fetch('/api/blogs', { cache: 'no-store' }),
          fetch('/api/cms/public-config', { cache: 'no-store' }),
        ]);

        let loadedPosts: BlogPostRecord[] = [];
        if (blogsRes.ok && active) {
          const data = await safeParseJsonResponse<{ ok?: boolean; posts?: BlogPostRecord[] }>(blogsRes);
          if (data?.ok && Array.isArray(data.posts)) {
            loadedPosts = data.posts.filter(
              (p) =>
                (!p.website_id || p.website_id === UNIVERSITY_BRAND.websiteId) &&
                p.status === 'published'
            );
            setPosts(loadedPosts);
          } else {
            setLoadError(true);
          }
        } else if (!blogsRes.ok && active) {
          setLoadError(true);
        }

        if (active && activeArticleSlug) {
          const foundInList = loadedPosts.find(
            (p) => (p.slug || '').toLowerCase() === activeArticleSlug
          );
          if (!foundInList) {
            try {
              const singleRes = await fetch(`/api/blogs/${encodeURIComponent(activeArticleSlug)}`, {
                cache: 'no-store',
              });
              const singleData = await safeParseJsonResponse<{
                ok?: boolean;
                post?: BlogPostRecord;
                redirectTo?: string;
              }>(singleRes);
              if (!active) return;
              if (singleData?.redirectTo) {
                onNavigate(singleData.redirectTo);
                return;
              }
              if (singleRes.ok && singleData?.ok && singleData.post) {
                setFallbackArticle(singleData.post);
                setLoadError(false);
              }
            } catch {
              // Keep standard not-found / error handling
            }
          }
        }

        if (cfgRes.ok && active) {
          const cfg = await safeParseJsonResponse<{
            ok?: boolean;
            categories?: BlogCategory[];
            settings?: CmsSettings;
          }>(cfgRes);
          if (cfg?.ok) {
            if (Array.isArray(cfg.categories)) setCategories(cfg.categories);
            if (cfg.settings) setSettings(cfg.settings);
          }
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [pathname, activeArticleSlug, onNavigate, reloadNonce]);

  const activeArticle = useMemo(() => {
    if (!activeArticleSlug) return null;
    const fromList = posts.find((p) => (p.slug || '').toLowerCase() === activeArticleSlug);
    if (fromList) return fromList;
    if (fallbackArticle && (fallbackArticle.slug || '').toLowerCase() === activeArticleSlug) {
      return fallbackArticle;
    }
    return null;
  }, [posts, fallbackArticle, activeArticleSlug]);

  useEffect(() => {
    setCurrentPage(1);
    setOpenFaqIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeCategorySlug, activeArticleSlug]);

  // Sync Head SEO Metadata (Title, Description, Robots, Canonical, OG, Structured Data)
  useEffect(() => {
    const origin = window.location.origin;
    const setMeta = (selector: string, attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    const existingLd = document.getElementById('dynamic-blog-jsonld');
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (activeArticle) {
      const articleUrl = activeArticle.canonical_url || `${origin}/blogs/${activeArticle.slug}/`;
      const pageTitle = `${activeArticle.meta_title || activeArticle.title} | ${UNIVERSITY_BRAND.universityName}`;
      const desc =
        getCleanBlogExcerpt(
          activeArticle.meta_description || activeArticle.excerpt,
          activeArticle.content
        ) || UNIVERSITY_BRAND.tagline;
      const rawImg = activeArticle.og_image || activeArticle.featured_image_url || '/og-cover.jpg';
      const imgUrl = rawImg.startsWith('http') ? rawImg : `${origin}${rawImg}`;
      const robotsVal = activeArticle.robots || settings.default_robots || 'index, follow';

      document.title = pageTitle;
      setMeta('meta[name="description"]', 'name', 'description', desc);
      setMeta('meta[name="robots"]', 'name', 'robots', robotsVal);
      setMeta('meta[property="og:type"]', 'property', 'og:type', 'article');
      setMeta(
        'meta[property="og:title"]',
        'property',
        'og:title',
        activeArticle.og_title || pageTitle
      );
      setMeta(
        'meta[property="og:description"]',
        'property',
        'og:description',
        activeArticle.og_description || desc
      );
      setMeta('meta[property="og:url"]', 'property', 'og:url', articleUrl);
      setMeta('meta[property="og:image"]', 'property', 'og:image', imgUrl);
      if (canonical) canonical.href = articleUrl;

      const graph: Array<Record<string, unknown>> = [
        {
          '@type': 'BlogPosting',
          headline: activeArticle.title,
          description: desc,
          image: imgUrl,
          author: activeArticle.author_name
            ? { '@type': 'Person', name: activeArticle.author_name }
            : { '@type': 'Organization', name: UNIVERSITY_BRAND.universityName },
          publisher: { '@type': 'CollegeOrUniversity', name: UNIVERSITY_BRAND.universityName },
          datePublished: activeArticle.published_at || activeArticle.created_at,
          dateModified: activeArticle.updated_at || activeArticle.created_at,
          mainEntityOfPage: articleUrl,
          keywords: activeArticle.focus_keyword || activeArticle.primary_keyword || undefined,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs/` },
            { '@type': 'ListItem', position: 3, name: activeArticle.title, item: articleUrl },
          ],
        },
      ];

      if (Array.isArray(activeArticle.faqs) && activeArticle.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: activeArticle.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      const script = existingLd || document.createElement('script');
      script.id = 'dynamic-blog-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
      if (!existingLd) document.head.appendChild(script);
    } else {
      const activeCat = categories.find((c) => c.slug === activeCategorySlug);
      const listingTitle = activeCat
        ? `${activeCat.name} Articles | ${UNIVERSITY_BRAND.universityName} Blog`
        : `Official Blog & Career Insights | ${UNIVERSITY_BRAND.universityName}`;
      const listingDesc = activeCat?.description
        ? activeCat.description
        : `Read UGC-entitled online degree guides, admission insights, and career resources from ${UNIVERSITY_BRAND.universityName}.`;
      const listingUrl = activeCat
        ? `${origin}/blogs/category/${activeCat.slug}/`
        : `${origin}/blogs/`;

      document.title = listingTitle;
      setMeta('meta[name="description"]', 'name', 'description', listingDesc);
      setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');
      setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
      setMeta('meta[property="og:title"]', 'property', 'og:title', listingTitle);
      setMeta('meta[property="og:description"]', 'property', 'og:description', listingDesc);
      setMeta('meta[property="og:url"]', 'property', 'og:url', listingUrl);
      if (canonical) canonical.href = listingUrl;
      if (existingLd) existingLd.remove();
    }
  }, [activeArticle, activeCategorySlug, categories, settings.default_robots]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (activeCategorySlug) {
        const matchesCat =
          post.category_slug?.toLowerCase() === activeCategorySlug ||
          slugMatch(post.category_name || '', activeCategorySlug);
        if (!matchesCat) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${post.title} ${post.excerpt} ${post.focus_keyword || ''} ${
          post.category_name || ''
        } ${(post.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeCategorySlug, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const pagedPosts = filteredPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const tocHeadings = useMemo(
    () => (activeArticle ? extractTocHeadings(activeArticle.content || '') : []),
    [activeArticle]
  );

  const relatedPosts = useMemo(() => {
    if (!activeArticle) return [];
    return posts
      .filter((p) => p.id !== activeArticle.id)
      .sort((a, b) => {
        const aSameCat = a.category_id && a.category_id === activeArticle.category_id ? 1 : 0;
        const bSameCat = b.category_id && b.category_id === activeArticle.category_id ? 1 : 0;
        return bSameCat - aSameCat;
      })
      .slice(0, 3);
  }, [posts, activeArticle]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCategorySlug);

  const shareUrl = activeArticle
    ? activeArticle.canonical_url || `${window.location.origin}/blogs/${activeArticle.slug}/`
    : window.location.href;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* University Branded Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-gray-200 py-3">
        <div className="site-container flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="flex shrink-0 items-center w-[130px] sm:w-[155px]"
              aria-label={UNIVERSITY_BRAND.universityName}
            >
              <img
                src={UNIVERSITY_BRAND.logoUrl}
                alt={UNIVERSITY_BRAND.universityName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </a>

            <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#13294b] whitespace-nowrap"
              >
                Home
              </a>
              <a
                href="/blogs/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blogs/');
                }}
                className="text-[#13294b] font-semibold whitespace-nowrap"
              >
                All Blogs
              </a>
              <a
                href="/#programs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                  setTimeout(() => document.getElementById('programs')?.scrollIntoView(), 80);
                }}
                className="hover:text-[#13294b] whitespace-nowrap"
              >
                Online Programs
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenApplyModal(
                  activeArticle?.cta_course || activeArticle?.focus_keyword || '',
                  'apply',
                  activeArticle
                    ? {
                        title: activeArticle.title,
                        slug: activeArticle.slug,
                        sourceType: 'blog',
                        formName: 'Blog Navbar Apply Now',
                      }
                    : { sourceType: 'blog', formName: 'Blogs Header Apply Now' }
                )
              }
              className="btn-primary px-4 py-2 rounded-md whitespace-nowrap"
            >
              Apply Now
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Blog Navigation"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-gray-200 text-[#13294b] hover:bg-gray-50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden site-container mt-3 pt-3 pb-1 border-t border-gray-100 flex flex-col gap-1 text-sm font-medium text-slate-700">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigate('/');
              }}
              className="px-3 py-2 rounded-md hover:bg-gray-50 hover:text-[#13294b]"
            >
              Home
            </a>
            <a
              href="/blogs/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigate('/blogs/');
              }}
              className="px-3 py-2 rounded-md font-semibold text-[#13294b] hover:bg-gray-50"
            >
              All Blogs
            </a>
            <a
              href="/#programs"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigate('/');
                setTimeout(() => document.getElementById('programs')?.scrollIntoView(), 80);
              }}
              className="px-3 py-2 rounded-md hover:bg-gray-50 hover:text-[#13294b]"
            >
              Online Programs
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">
        {loading ? (
          <div className="site-container py-16 space-y-6 animate-pulse">
            <div className="h-6 bg-slate-200 rounded w-1/3" />
            <div className="h-64 bg-slate-200 rounded-xl w-full" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-60 bg-slate-100 rounded-xl" />
              ))}
            </div>
          </div>
        ) : activeArticleSlug ? (
          activeArticle ? (
            /* Single Public Blog Article Page */
            <article className="py-8 sm:py-12">
              <div className="site-container max-w-5xl">
                {/* Breadcrumbs */}
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-5"
                >
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/');
                    }}
                    className="hover:text-[#13294b]"
                  >
                    Home
                  </a>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <a
                    href="/blogs/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/blogs/');
                    }}
                    className="hover:text-[#13294b]"
                  >
                    Blogs
                  </a>
                  {activeArticle.category_name && activeArticle.category_slug && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      <a
                        href={`/blogs/category/${activeArticle.category_slug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/blogs/category/${activeArticle.category_slug}/`);
                        }}
                        className="hover:text-[#13294b]"
                      >
                        {activeArticle.category_name}
                      </a>
                    </>
                  )}
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="text-[#13294b] font-medium line-clamp-1">
                    {activeArticle.title}
                  </span>
                </nav>

                {/* Article Header */}
                <header className="space-y-4 mb-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#13294b]">
                      {activeArticle.category_name || 'University Insights'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      Published {formatBlogDisplayDate(activeArticle.published_at || activeArticle.created_at)}
                    </span>
                    {activeArticle.updated_at && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Updated {formatBlogDisplayDate(activeArticle.updated_at)}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {estimateReadTime(activeArticle.content, activeArticle.excerpt)}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#13294b] leading-tight">
                    {activeArticle.title}
                  </h1>

                  {activeArticle.excerpt && (
                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                      {getCleanBlogExcerpt(activeArticle.excerpt, activeArticle.content)}
                    </p>
                  )}

                  {/* Author Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      {activeArticle.author_avatar ? (
                        <img
                          src={activeArticle.author_avatar}
                          alt={activeArticle.author_name || UNIVERSITY_BRAND.universityName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#13294b] text-white font-bold text-sm flex items-center justify-center">
                          {(activeArticle.author_name || UNIVERSITY_BRAND.shortName).slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {activeArticle.author_name || `${UNIVERSITY_BRAND.universityName} Editorial`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {activeArticle.author_role || 'Academic & Career Advisory Desk'}
                        </p>
                      </div>
                    </div>

                    {Array.isArray(activeArticle.tags) && activeArticle.tags.length > 0 && (
                      <div className="text-xs text-slate-500">
                        Topics: {activeArticle.tags.join(' · ')}
                      </div>
                    )}
                  </div>
                </header>

                {/* Featured Image (1200x628 aspect ratio) */}
                {activeArticle.featured_image_url?.trim() && !failedImageIds[activeArticle.id] && (
                  <div className="mb-8 rounded-2xl overflow-hidden border border-gray-200 bg-slate-100 aspect-[1200/628]">
                    <img
                      src={activeArticle.featured_image_url}
                      alt={activeArticle.featured_image_alt || activeArticle.title}
                      title={activeArticle.featured_image_title || activeArticle.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImageIds((prev) => ({ ...prev, [activeArticle.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Main Article Content + Table of Contents Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {tocHeadings.length > 0 && (
                    <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-slate-50 border border-gray-200 rounded-xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#13294b]">
                        <ListTree className="w-4 h-4" aria-hidden="true" />
                        <span>Table of Contents</span>
                      </div>
                      <nav aria-label="Table of Contents" className="space-y-1.5">
                        {tocHeadings.map((item) => (
                          <a
                            key={item.id}
                            href={`#${item.id}`}
                            className={`block text-xs sm:text-sm text-slate-700 hover:text-[#13294b] hover:underline leading-snug ${
                              item.level === 3 ? 'pl-3' : item.level === 4 ? 'pl-6' : 'font-medium'
                            }`}
                          >
                            {item.text}
                          </a>
                        ))}
                      </nav>
                    </aside>
                  )}

                  <div className={tocHeadings.length > 0 ? 'lg:col-span-8 space-y-8' : 'lg:col-span-12 space-y-8'}>
                    <RichBlogContent
                      content={activeArticle.content || ''}
                      blogTitle={activeArticle.title}
                      blogSlug={activeArticle.slug}
                      defaultCourse={activeArticle.cta_course || activeArticle.focus_keyword || ''}
                      onApplyClick={(course, ctaLabel) =>
                        onOpenApplyModal(
                          course || activeArticle.cta_course || activeArticle.focus_keyword || '',
                          'apply',
                          {
                            title: activeArticle.title,
                            slug: activeArticle.slug,
                            sourceType: 'blog',
                            formName: ctaLabel || 'Blog Content Apply Now CTA',
                          }
                        )
                      }
                    />

                    {/* FAQ Accordion Section */}
                    {Array.isArray(activeArticle.faqs) && activeArticle.faqs.length > 0 && (
                      <section className="border border-gray-200 rounded-xl p-5 sm:p-6 bg-white space-y-3">
                        <h2 className="text-lg sm:text-xl font-bold text-[#13294b]">
                          Frequently Asked Questions
                        </h2>
                        <div className="divide-y divide-gray-100">
                          {activeArticle.faqs.map((faq, idx) => {
                            const isOpen = openFaqIdx === idx;
                            return (
                              <div key={idx} className="py-3">
                                <button
                                  type="button"
                                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                  aria-expanded={isOpen}
                                  className="w-full flex items-center justify-between gap-3 text-left text-sm sm:text-base font-semibold text-[#13294b] cursor-pointer"
                                >
                                  <span>{faq.question}</span>
                                  <ChevronDown
                                    className={`w-4 h-4 shrink-0 transition-transform ${
                                      isOpen ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                                {isOpen && (
                                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                                    {faq.answer}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Global Blog Apply Now Lead Form Card (only shown if blog does not already embed a Lead Form block) */}
                    {(activeArticle.cta_enabled ?? settings.default_cta_enabled) &&
                      !/data-cms-block\s*=\s*["']lead-form["']/i.test(activeArticle.content || '') && (
                      <BlogLeadFormCard
                        title={
                          activeArticle.cta_title ||
                          activeArticle.cta_course ||
                          settings.default_cta_title ||
                          'Apply Now'
                        }
                        subtitle={settings.default_cta_subtitle}
                        buttonText={
                          activeArticle.cta_button_text || settings.default_cta_button_text || 'Apply Now'
                        }
                        defaultCourse={
                          activeArticle.cta_course ||
                          settings.default_cta_course ||
                          activeArticle.focus_keyword ||
                          ''
                        }
                        source="blog_inline_form"
                        sourceType="blog"
                        sourceBlogTitle={activeArticle.title}
                        sourceBlogSlug={activeArticle.slug}
                        formName="Blog Bottom Apply Now Form"
                      />
                    )}

                    {/* Share Bar */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13294b]">
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Share this guide:</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(shareUrl).then(() => {
                              setCopiedLink(true);
                              setTimeout(() => setCopiedLink(false), 2000);
                            });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-white border border-gray-200 hover:border-[#13294b] text-slate-700 font-medium cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                        </button>
                        <a
                          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-md bg-[#0a66c2] text-white font-semibold"
                        >
                          LinkedIn
                        </a>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(`${activeArticle.title} - ${shareUrl}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-md bg-[#25D366] text-white font-semibold"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Related Blogs */}
                    {relatedPosts.length > 0 && (
                      <section className="pt-4 border-t border-gray-200 space-y-4">
                        <h3 className="text-lg font-bold text-[#13294b]">Related Articles</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {relatedPosts.map((rel) => {
                            const relImg = (rel.featured_image_url || '').trim();
                            const showRelImg = Boolean(relImg) && !failedImageIds[rel.id];
                            return (
                              <a
                                key={rel.id}
                                href={`/blogs/${rel.slug}/`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onNavigate(`/blogs/${rel.slug}/`);
                                }}
                                className="border border-gray-200 rounded-xl overflow-hidden bg-white hover:shadow-md transition-shadow flex flex-col"
                              >
                                <div className="h-32 bg-slate-100 overflow-hidden">
                                  {showRelImg ? (
                                    <img
                                      src={relImg}
                                      alt={rel.featured_image_alt || rel.title}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setFailedImageIds((prev) => ({ ...prev, [rel.id]: true }))
                                      }
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[#13294b] via-[#1a315b] to-[#26437a] text-white p-3 flex flex-col justify-between">
                                      <span className="text-[10px] font-semibold text-amber-300 truncate">
                                        {rel.category_name || `${UNIVERSITY_BRAND.shortName} Guide`}
                                      </span>
                                      <p className="text-xs font-bold leading-snug line-clamp-2 text-white/95">
                                        {rel.title}
                                      </p>
                                    </div>
                                  )}
                                </div>
                                <div className="p-3.5 space-y-1.5">
                                  <span className="text-[11px] font-semibold text-[#1a315b]">
                                    {rel.category_name || 'Insights'}
                                  </span>
                                  <h4 className="text-sm font-bold text-slate-900 line-clamp-2">
                                    {rel.title}
                                  </h4>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="site-container py-20 text-center space-y-4">
              <h1 className="text-2xl font-bold text-[#13294b]">
                {loadError ? 'Could Not Load Article' : 'Article Not Found'}
              </h1>
              <p className="text-sm text-slate-600">
                {loadError
                  ? 'A temporary connection error prevented loading this article. Please try again.'
                  : 'This article may be in draft mode or has moved to a different URL.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {loadError && (
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="px-5 py-2.5 rounded-lg border border-[#13294b] text-[#13294b] text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Retry Loading
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('/blogs/')}
                  className="btn-primary px-5 py-2.5 rounded-lg inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Browse All Blogs</span>
                </button>
              </div>
            </div>
          )
        ) : (
          /* Public Blog Listing & Category Archive Page (/blogs/ & /blogs/category/:slug/) */
          <section className="py-10 sm:py-14 bg-slate-50 min-h-[65vh]">
            <div className="site-container space-y-8">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/');
                    }}
                    className="hover:text-[#13294b]"
                  >
                    Home
                  </a>
                  <span aria-hidden="true">/</span>
                  <span>Blogs</span>
                  {activeCategoryObj && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#13294b] font-medium">{activeCategoryObj.name}</span>
                    </>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-[#13294b]">
                  {activeCategoryObj
                    ? `${activeCategoryObj.name} — ${UNIVERSITY_BRAND.universityName}`
                    : `${UNIVERSITY_BRAND.universityName} Blog & Career Guides`}
                </h1>
                <p className="text-sm sm:text-base text-slate-600">
                  {activeCategoryObj?.description ||
                    'Explore admission guides, curriculum insights, placement trends, and career advice.'}
                </p>
              </div>

              {/* Search & Category Tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/blogs/')}
                    className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                      !activeCategorySlug
                        ? 'bg-[#13294b] text-white'
                        : 'bg-white text-slate-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    All Topics ({posts.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onNavigate(`/blogs/category/${cat.slug}/`)}
                      className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                        activeCategorySlug === cat.slug
                          ? 'bg-[#13294b] text-white'
                          : 'bg-white text-slate-700 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search articles..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#13294b]"
                  />
                </div>
              </div>

              {pagedPosts.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-3">
                  <BookOpen className="w-8 h-8 text-[#13294b]/60 mx-auto" />
                  <h2 className="text-lg font-bold text-[#13294b]">
                    {loadError ? 'Unable to Load Articles' : 'No Articles Found'}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {loadError
                      ? 'Could not fetch published articles right now. Please retry.'
                      : searchQuery
                      ? 'No published articles match your search query.'
                      : `No published articles are available in ${
                          activeCategoryObj?.name || UNIVERSITY_BRAND.universityName
                        } yet.`}
                  </p>
                  {loadError && (
                    <button
                      type="button"
                      onClick={() => setReloadNonce((n) => n + 1)}
                      className="btn-primary px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      Retry Loading
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pagedPosts.map((post) => {
                    const postImg = (post.featured_image_url || '').trim();
                    const showPostImg = Boolean(postImg) && !failedImageIds[post.id];
                    return (
                    <article
                      key={post.id}
                      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        <a
                          href={`/blogs/${post.slug}/`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/blogs/${post.slug}/`);
                          }}
                          className="block h-48 bg-slate-100 overflow-hidden"
                        >
                          {showPostImg ? (
                            <img
                              src={postImg}
                              alt={post.featured_image_alt || post.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImageIds((prev) => ({ ...prev, [post.id]: true }))
                              }
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#13294b] via-[#1a315b] to-[#26437a] text-white p-5 flex flex-col justify-between">
                              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-300">
                                <span className="truncate">
                                  {post.category_name || `${UNIVERSITY_BRAND.shortName} Guide`}
                                </span>
                                <BookOpen className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                              </div>
                              <p className="text-base font-bold leading-snug line-clamp-3 text-white/95">
                                {post.title}
                              </p>
                            </div>
                          )}
                        </a>

                        <div className="p-5 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-[#1a315b]">
                              {post.category_name || post.focus_keyword || 'Insights'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{estimateReadTime(post.content, post.excerpt)}</span>
                          </div>

                          <h2 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2">
                            <a
                              href={`/blogs/${post.slug}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(`/blogs/${post.slug}/`);
                              }}
                              className="hover:text-[#13294b]"
                            >
                              {post.title}
                            </a>
                          </h2>

                          <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {getCleanBlogExcerpt(post.excerpt, post.content)}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {post.author_name || UNIVERSITY_BRAND.shortName} ·{' '}
                          {formatBlogDisplayDate(post.published_at || post.created_at)}
                        </span>
                        <a
                          href={`/blogs/${post.slug}/`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/blogs/${post.slug}/`);
                          }}
                          className="font-semibold text-[#13294b] inline-flex items-center gap-1 hover:text-amber-600"
                        >
                          <span>Read</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setCurrentPage(pg)}
                      className={`w-9 h-9 rounded-md text-xs font-semibold cursor-pointer ${
                        pg === currentPage
                          ? 'bg-[#13294b] text-white'
                          : 'bg-white border border-gray-300 text-slate-700 hover:bg-gray-100'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer
        onOpenModal={(course, ev) =>
          onOpenApplyModal(course, ev, {
            title: activeArticle?.title,
            slug: activeArticle?.slug,
            sourceType: 'blog',
            formName: 'Blog Footer CTA',
          })
        }
      />
    </div>
  );
};

function slugMatch(label: string, targetSlug: string): boolean {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-') === targetSlug;
}

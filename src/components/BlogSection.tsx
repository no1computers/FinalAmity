import React, { useState, useEffect, useCallback } from 'react';
import { Clock, ArrowRight, Edit3, BookOpen } from 'lucide-react';
import {
  BlogPostRecord,
  WEBSITE_IDENTITY,
  estimateReadTime,
  formatBlogDisplayDate,
  getCleanBlogExcerpt,
} from '../data/blogData';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';

interface BlogSectionProps {
  onNavigate?: (to: string) => void;
  onApplyFromBlog: (course?: string) => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({ onNavigate, onApplyFromBlog }) => {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  const loadPublishedBlogs = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch('/api/blogs', { cache: 'no-store' });
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      const data = (await res.json()) as { ok?: boolean; posts?: BlogPostRecord[] };
      if (data.ok && Array.isArray(data.posts)) {
        setPosts(
          data.posts.filter(
            (p) =>
              (!p.website_id || p.website_id === WEBSITE_IDENTITY.id) &&
              p.status === 'published'
          )
        );
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedBlogs();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadPublishedBlogs();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [loadPublishedBlogs]);

  const go = (to: string) => {
    if (onNavigate) {
      onNavigate(to);
    } else {
      window.history.pushState(null, '', to);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const latestPosts = posts.slice(0, 4);

  return (
    <section id="blog" className="py-10 lg:py-16 bg-gray-100">
      <div className="site-container">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:mb-10">
          <div>
            <h2>{UNIVERSITY_BRAND.universityName} Blog &amp; Insights</h2>
            <p className="text-sm md:text-base text-slate-600 mt-1">
              Career guides, admission updates, and industry perspectives for{' '}
              {UNIVERSITY_BRAND.shortName} Online learners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/blogs/"
              onClick={(e) => {
                e.preventDefault();
                go('/blogs/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#13294b] bg-white text-[#13294b] hover:bg-[#13294b] hover:text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>View All Blogs</span>
            </a>

            <a
              href="/admin/"
              onClick={(e) => {
                e.preventDefault();
                go('/admin/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-gray-300 bg-white text-slate-700 hover:border-[#13294b] hover:text-[#13294b] text-xs sm:text-sm font-semibold transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CMS Admin</span>
            </a>
          </div>
        </div>

        {/* Blog Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden h-[340px] animate-pulse"
              >
                <div className="h-[170px] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : latestPosts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3.5">
            <h3 className="text-base sm:text-lg font-bold text-[#13294b]">
              {UNIVERSITY_BRAND.universityName} Career &amp; Admission Guides
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {loadError
                ? 'Could not load published articles right now. Please try refreshing.'
                : 'Fresh guides on UGC-entitled MBA, MCA, BBA, and BCA admissions, fee schedules, and placement preparation are published regularly in our blog hub.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {loadError && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    loadPublishedBlogs();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#13294b] bg-white text-[#13294b] text-xs sm:text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  <span>Retry Loading Blogs</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onApplyFromBlog()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#13294b] text-white text-xs sm:text-sm font-semibold hover:bg-[#1a315b] cursor-pointer"
              >
                <span>Get Free Admission Counselling</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="/blogs/"
                onClick={(e) => {
                  e.preventDefault();
                  go('/blogs/');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-gray-300 bg-white text-[#13294b] text-xs sm:text-sm font-semibold hover:bg-gray-50"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Explore Blog Hub</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {latestPosts.map((post) => {
              const readTime = estimateReadTime(post.content || '', post.excerpt || '');
              const displayDate = formatBlogDisplayDate(post.published_at || post.created_at);
              const imgUrl = (post.featured_image_url || '').trim();
              const showImg = Boolean(imgUrl) && !failedImageIds[post.id];
              return (
                <article
                  key={post.id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <a
                      href={`/blogs/${post.slug}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(`/blogs/${post.slug}/`);
                      }}
                      className="block h-[170px] w-full bg-slate-100 overflow-hidden"
                    >
                      {showImg ? (
                        <img
                          src={imgUrl}
                          alt={post.featured_image_alt || post.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImageIds((prev) => ({ ...prev, [post.id]: true }))
                          }
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#13294b] via-[#1a315b] to-[#26437a] text-white p-4 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-300">
                            <span className="truncate">
                              {post.category_name || `${UNIVERSITY_BRAND.shortName} Guide`}
                            </span>
                            <BookOpen className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                          </div>
                          <p className="text-sm font-bold leading-snug line-clamp-3 text-white/95">
                            {post.title}
                          </p>
                        </div>
                      )}
                    </a>

                    <div className="p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#1a315b]">
                          {post.category_name || post.focus_keyword || `${UNIVERSITY_BRAND.shortName} Insights`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {readTime}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-slate-900 leading-snug line-clamp-2">
                        <a
                          href={`/blogs/${post.slug}/`}
                          onClick={(e) => {
                            e.preventDefault();
                            go(`/blogs/${post.slug}/`);
                          }}
                          className="hover:text-[#13294b] transition-colors"
                        >
                          {post.title}
                        </a>
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {getCleanBlogExcerpt(post.excerpt, post.content)}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between">
                    <time
                      dateTime={post.published_at || post.created_at}
                      className="text-xs text-slate-500"
                    >
                      {displayDate}
                    </time>
                    <a
                      href={`/blogs/${post.slug}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(`/blogs/${post.slug}/`);
                      }}
                      className="text-xs sm:text-sm font-semibold text-[#1a315b] hover:text-amber-600 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

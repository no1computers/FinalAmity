export interface SeoCheckItem {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export interface SeoAuditResult {
  score: number;
  wordCount: number;
  estimatedReadTime: string;
  checks: SeoCheckItem[];
}

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function analyzeBlogOnPageSeo(fields: {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  primaryKeyword?: string;
  featuredImageUrl: string;
  featuredImageAlt?: string;
  excerpt: string;
  content: string;
  canonicalUrl: string;
}): SeoAuditResult {
  const stripHtml = (input: string) =>
    (input || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const kw = (fields.focusKeyword || fields.primaryKeyword || '').trim().toLowerCase();
  const seoTitle = fields.metaTitle.trim() || fields.title.trim();
  const seoDesc = fields.metaDescription.trim() || stripHtml(fields.excerpt);
  const body = `${stripHtml(fields.excerpt)}\n${stripHtml(fields.content)}`.trim();
  const words = body ? body.split(/\s+/).filter(Boolean).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 180));

  const titleWords = kw ? kw.split(/\s+/).filter((w) => w.length > 2) : [];
  const keywordMatch = (text: string) => {
    if (!kw) return false;
    const lower = text.toLowerCase();
    if (lower.includes(kw)) return true;
    return titleWords.length > 0 && titleWords.every((w) => lower.includes(w));
  };

  const hasHeadings = /<h[2-4]\b|^#{2,4}\s+/im.test(fields.content || '');

  const checks: SeoCheckItem[] = [
    {
      id: 'meta-title',
      label: `Meta Title length (${seoTitle.length}/60 chars)`,
      passed: seoTitle.length >= 30 && seoTitle.length <= 65,
      hint: 'Keep Meta Title between 30–65 characters for optimal search snippet width.',
    },
    {
      id: 'meta-desc',
      label: `Meta Description length (${seoDesc.length}/160 chars)`,
      passed: seoDesc.length >= 110 && seoDesc.length <= 165,
      hint: 'Target 110–165 characters so search engines display your full snippet.',
    },
    {
      id: 'clean-slug',
      label: 'Clean SEO URL Slug',
      passed:
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug.trim()) && fields.slug.trim().length <= 90,
      hint: 'Use lowercase words separated by hyphens (e.g., online-mba-admission-guide).',
    },
    {
      id: 'kw-title',
      label: 'Focus Keyword in Title & Slug',
      passed: Boolean(kw) && keywordMatch(seoTitle) && keywordMatch(fields.slug.replace(/-/g, ' ')),
      hint: 'Include your Focus Keyword in both Meta Title and URL Slug.',
    },
    {
      id: 'kw-body',
      label: 'Focus Keyword in Description & Content',
      passed: Boolean(kw) && keywordMatch(seoDesc) && keywordMatch(body),
      hint: 'Mention your Focus Keyword naturally in the description and article body.',
    },
    {
      id: 'featured-img',
      label: 'Featured Image & Alt Text',
      passed: Boolean(fields.featuredImageUrl.trim()) && Boolean((fields.featuredImageAlt || fields.title).trim()),
      hint: 'Set a featured image (1200x628 recommended) and descriptive Alt Text.',
    },
    {
      id: 'headings-toc',
      label: 'Structured Headings (H2–H4 for TOC)',
      passed: hasHeadings,
      hint: 'Add H2/H3 headings to structure the article and generate a Table of Contents.',
    },
    {
      id: 'content-depth',
      label: `Content Depth (${words} words)`,
      passed: words >= 80 && fields.excerpt.trim().length >= 20,
      hint: 'Write a clear excerpt (20+ chars) and informative content (80+ words).',
    },
    {
      id: 'canonical',
      label: 'Canonical URL Configured',
      passed: Boolean(fields.canonicalUrl.trim()),
      hint: 'Set canonical URL pointing to the public blog article.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    score,
    wordCount: words,
    estimatedReadTime: `${minutes} min read`,
    checks,
  };
}

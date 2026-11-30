export const WEBSITE_IDENTITY = {
  id: 'amity' as const,
  name: 'Amity',
};

export type BlogStatus = 'draft' | 'pending' | 'published' | 'scheduled';

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogCategory {
  id: string;
  website_id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
  postCount?: number;
}

export interface BlogAuthor {
  id: string;
  website_id: string;
  name: string;
  role: string;
  avatar_url: string;
  bio: string;
  created_at: string;
  updated_at: string;
  postCount?: number;
}

export interface MediaAsset {
  id: string;
  website_id: string;
  url: string;
  storage_path: string;
  title: string;
  alt_text: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface CmsSettings {
  website_id: string;
  default_cta_enabled: boolean;
  default_cta_title: string;
  default_cta_subtitle: string;
  default_cta_button_text: string;
  default_cta_course: string;
  default_robots: 'index, follow' | 'noindex, nofollow';
  updated_at: string;
}

export interface BlogPostRecord {
  id: string;
  website_id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  focus_keyword: string | null;
  canonical_url: string | null;
  status: BlogStatus;
  raw_status?: 'draft' | 'published';
  created_by?: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category_id?: string | null;
  category_name?: string;
  category_slug?: string;
  author_id?: string | null;
  author_name?: string;
  author_role?: string;
  author_avatar?: string;
  author_bio?: string;
  tags?: string[];
  faqs?: BlogFaqItem[];
  featured_image_alt?: string;
  featured_image_title?: string;
  primary_keyword?: string;
  robots?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  scheduled_at?: string | null;
  cta_enabled?: boolean;
  cta_title?: string;
  cta_button_text?: string;
  cta_course?: string;
  old_slugs?: string[];
}

export interface AdminLeadRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  website_source: string;
  course: string | null;
  city: string | null;
  message: string | null;
  crm_status: string | null;
  created_at: string;
  student_name: string;
  mobile: string;
  university_name: string;
  university_slug: string;
  source_type: string;
  source_page: string;
  source_url: string;
  source_blog_title: string;
  source_blog_slug: string;
  form_name: string;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export function slugifyHeadingId(text: string, index = 0): string {
  const base = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
  return base ? `${base}-${index + 1}` : `section-${index + 1}`;
}

export function extractTocHeadings(content: string): TocHeading[] {
  const input = (content || '').trim();
  if (!input) return [];

  const headings: TocHeading[] = [];
  const looksLikeHtml = /<(h[2-4]|p|div|ul|ol)\b[^>]*>/i.test(input);

  if (looksLikeHtml && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(input, 'text/html');
    const nodes = doc.body.querySelectorAll('h2, h3, h4');
    nodes.forEach((node) => {
      const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      const levelNum = Number(node.tagName.slice(1));
      const level = (levelNum === 3 || levelNum === 4 ? levelNum : 2) as 2 | 3 | 4;
      headings.push({
        id: slugifyHeadingId(text, headings.length),
        text,
        level,
      });
    });
    return headings;
  }

  // Fallback regex/Markdown extraction
  const htmlHeadingRegex = /<(h[2-4])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = htmlHeadingRegex.exec(input)) !== null) {
    const text = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const levelNum = Number(match[1].slice(1));
    const level = (levelNum === 3 || levelNum === 4 ? levelNum : 2) as 2 | 3 | 4;
    headings.push({
      id: slugifyHeadingId(text, headings.length),
      text,
      level,
    });
  }
  if (headings.length > 0) return headings;

  const lines = input.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    const mdMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (!mdMatch) continue;
    const level = mdMatch[1].length as 2 | 3 | 4;
    const text = mdMatch[2].trim();
    if (!text) continue;
    headings.push({
      id: slugifyHeadingId(text, headings.length),
      text,
      level,
    });
  }
  return headings;
}

export function estimateReadTime(
  content?: string | null,
  excerpt?: string | null
): string {
  const combined = `${excerpt || ''} ${content || ''}`
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  const words = combined ? combined.split(/\s+/).filter(Boolean).length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

export function formatBlogDisplayDate(iso?: string | null): string {
  if (!iso) return 'Recent';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Recent';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getCleanBlogExcerpt(
  excerpt?: string | null,
  content?: string | null,
  maxLen = 170
): string {
  const raw = (excerpt || '').trim() || (content || '').trim();
  if (!raw) return '';
  const plain = raw
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen).replace(/\s+\S*$/, '')}...`;
}

export function parseBlogContentBlocks(content: string): {
  paragraphs: string[];
  highlights: string[];
} {
  const lines = (content || '')
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  const highlights: string[] = [];

  for (const block of lines) {
    const bulletLines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^[-*•]\s+/.test(l));

    if (bulletLines.length > 0 && bulletLines.length === block.split(/\r?\n/).filter((l) => l.trim()).length) {
      bulletLines.forEach((b) => highlights.push(b.replace(/^[-*•]\s+/, '').trim()));
    } else {
      paragraphs.push(block);
    }
  }

  return { paragraphs, highlights };
}

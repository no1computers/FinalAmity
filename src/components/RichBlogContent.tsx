import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { parseBlogContentBlocks, slugifyHeadingId } from '../data/blogData';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';
import { BlogLeadFormCard } from './BlogLeadFormCard';

interface RichBlogContentProps {
  content: string;
  blogTitle?: string;
  blogSlug?: string;
  defaultCourse?: string;
  onApplyClick?: (course?: string, ctaLabel?: string) => void;
}

const ALLOWED_TAGS = new Set([
  'P',
  'H1',
  'H2',
  'H3',
  'H4',
  'UL',
  'OL',
  'LI',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'FONT',
  'BLOCKQUOTE',
  'A',
  'IMG',
  'FIGURE',
  'FIGCAPTION',
  'TABLE',
  'THEAD',
  'TBODY',
  'TR',
  'TH',
  'TD',
  'BR',
  'HR',
  'DIV',
  'SPAN',
]);

function extractSafeColor(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const val = raw.trim();
  if (/^#[0-9a-f]{3,8}$/i.test(val)) return val;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(val)) {
    return val;
  }
  if (/^[a-z]{3,20}$/i.test(val)) return val.toLowerCase();
  return undefined;
}

function extractInlineTextStyle(styleAttr: string | null): React.CSSProperties | undefined {
  if (!styleAttr) return undefined;
  const style: React.CSSProperties = {};
  const alignMatch = styleAttr.match(/text-align\s*:\s*(left|center|right|justify)/i);
  if (alignMatch) {
    style.textAlign = alignMatch[1].toLowerCase() as React.CSSProperties['textAlign'];
  }
  const colorMatch = styleAttr.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
  if (colorMatch) {
    const safeColor = extractSafeColor(colorMatch[1]);
    if (safeColor) style.color = safeColor;
  }
  const bgMatch = styleAttr.match(/(?:^|;)\s*background-color\s*:\s*([^;]+)/i);
  if (bgMatch) {
    const safeBg = extractSafeColor(bgMatch[1]);
    if (
      safeBg &&
      safeBg !== 'transparent' &&
      !/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(safeBg)
    ) {
      style.backgroundColor = safeBg;
    }
  }
  return Object.keys(style).length > 0 ? style : undefined;
}

function sanitizeHref(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('#')) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeImageSrc(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export const RichBlogContent: React.FC<RichBlogContentProps> = ({
  content,
  blogTitle = '',
  blogSlug = '',
  defaultCourse = '',
  onApplyClick,
}) => {
  const trimmed = (content || '').trim();
  if (!trimmed) {
    return <p className="text-slate-400 italic text-sm">No content available.</p>;
  }

  let headingCounter = 0;

  const renderSafeDomNode = (node: ChildNode, key: string): React.ReactNode => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as Element;
    const tag = el.tagName.toUpperCase();

    if (
      tag === 'SCRIPT' ||
      tag === 'STYLE' ||
      tag === 'IFRAME' ||
      tag === 'OBJECT' ||
      tag === 'EMBED' ||
      tag === 'SVG'
    ) {
      return null;
    }

    // Detect interactive CMS CTA or Inline Admission Form blocks inserted by Editor
    const blockType = el.getAttribute('data-cms-block');
    if (blockType === 'apply-cta') {
      const ctaText = el.getAttribute('data-cta-text') || `Apply Now to ${UNIVERSITY_BRAND.universityName}`;
      const blockCourse = el.getAttribute('data-course') || defaultCourse;
      return (
        <div
          key={key}
          className="my-5 rounded-xl border border-[#13294b]/20 bg-[#f8fafc] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1a315b]">
              {UNIVERSITY_BRAND.universityName} Admissions
            </p>
            <p className="text-base font-bold text-[#13294b]">{ctaText}</p>
            <p className="text-xs text-slate-600">
              UGC-entitled online degrees with Zero-Cost EMI and career support.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplyClick?.(blockCourse, ctaText)}
            className="btn-primary px-5 py-2.5 rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Apply Now</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      );
    }

    if (blockType === 'lead-form') {
      const formTitle = el.getAttribute('data-form-title') || 'Get Free Counseling';
      const hasSubtitleAttr = el.hasAttribute('data-form-subtitle');
      const formSubtitle = hasSubtitleAttr
        ? el.getAttribute('data-form-subtitle') || ''
        : `Get official ${UNIVERSITY_BRAND.universityName} fee structure, Zero-Cost EMI & free admission counselling`;
      const buttonText = el.getAttribute('data-button-text') || 'Apply Now';
      const blockCourse = el.getAttribute('data-course') || defaultCourse;
      return (
        <BlogLeadFormCard
          key={key}
          title={formTitle}
          subtitle={formSubtitle}
          buttonText={buttonText}
          defaultCourse={blockCourse}
          source="blog_inline_form"
          sourceType="blog"
          sourceBlogTitle={blogTitle}
          sourceBlogSlug={blogSlug}
          formName="Blog Inline Apply Now Form"
        />
      );
    }

    const children = Array.from(el.childNodes).map((child, idx) =>
      renderSafeDomNode(child, `${key}-${idx}`)
    );

    if (!ALLOWED_TAGS.has(tag)) {
      return <React.Fragment key={key}>{children}</React.Fragment>;
    }

    const inlineTextStyle = extractInlineTextStyle(el.getAttribute('style'));

    switch (tag) {
      case 'BR':
        return <br key={key} />;
      case 'HR':
        return <hr key={key} className="my-5 border-gray-200" />;
      case 'H1':
      case 'H2': {
        const headingText = (el.textContent || '').trim();
        const headingId = slugifyHeadingId(headingText, headingCounter++);
        return (
          <h2
            id={headingId}
            key={key}
            style={inlineTextStyle}
            className="text-xl sm:text-2xl font-bold text-[#13294b] pt-4 pb-1 scroll-mt-24"
          >
            {children}
          </h2>
        );
      }
      case 'H3': {
        const headingText = (el.textContent || '').trim();
        const headingId = slugifyHeadingId(headingText, headingCounter++);
        return (
          <h3
            id={headingId}
            key={key}
            style={inlineTextStyle}
            className="text-lg sm:text-xl font-semibold text-[#13294b] pt-3 scroll-mt-24"
          >
            {children}
          </h3>
        );
      }
      case 'H4': {
        const headingText = (el.textContent || '').trim();
        const headingId = slugifyHeadingId(headingText, headingCounter++);
        return (
          <h4
            id={headingId}
            key={key}
            style={inlineTextStyle}
            className="text-base font-semibold text-[#13294b] pt-2 scroll-mt-24"
          >
            {children}
          </h4>
        );
      }
      case 'UL':
        return (
          <ul key={key} className="list-disc pl-6 space-y-1.5 text-slate-700 text-sm sm:text-base">
            {children}
          </ul>
        );
      case 'OL':
        return (
          <ol key={key} className="list-decimal pl-6 space-y-1.5 text-slate-700 text-sm sm:text-base">
            {children}
          </ol>
        );
      case 'LI':
        return (
          <li key={key} style={inlineTextStyle}>
            {children}
          </li>
        );
      case 'STRONG':
      case 'B':
        return (
          <strong
            key={key}
            style={inlineTextStyle}
            className={`font-semibold ${inlineTextStyle?.color ? '' : 'text-slate-900'}`}
          >
            {children}
          </strong>
        );
      case 'EM':
      case 'I':
        return (
          <em key={key} style={inlineTextStyle}>
            {children}
          </em>
        );
      case 'U':
        return (
          <u key={key} style={inlineTextStyle}>
            {children}
          </u>
        );
      case 'S':
      case 'STRIKE':
        return (
          <s key={key} style={inlineTextStyle}>
            {children}
          </s>
        );
      case 'SPAN': {
        return (
          <span
            key={key}
            style={inlineTextStyle}
            className={inlineTextStyle?.backgroundColor ? 'px-0.5 rounded-xs' : undefined}
          >
            {children}
          </span>
        );
      }
      case 'FONT': {
        const fontColor = extractSafeColor(el.getAttribute('color'));
        return (
          <span key={key} style={fontColor ? { color: fontColor } : inlineTextStyle}>
            {children}
          </span>
        );
      }
      case 'BLOCKQUOTE':
        return (
          <blockquote
            key={key}
            style={inlineTextStyle}
            className="border border-slate-200 bg-slate-50 px-5 py-3.5 italic text-slate-700 rounded-lg my-3"
          >
            {children}
          </blockquote>
        );
      case 'TABLE':
        return (
          <div key={key} className="overflow-x-auto my-4 border border-gray-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              {children}
            </table>
          </div>
        );
      case 'THEAD':
        return <thead key={key} className="bg-slate-100 text-[#13294b] font-semibold">{children}</thead>;
      case 'TBODY':
        return <tbody key={key} className="divide-y divide-gray-200 bg-white">{children}</tbody>;
      case 'TR':
        return <tr key={key}>{children}</tr>;
      case 'TH':
        return <th key={key} className="px-3.5 py-2.5 border-b border-gray-200">{children}</th>;
      case 'TD':
        return <td key={key} className="px-3.5 py-2.5 text-slate-700">{children}</td>;
      case 'IMG': {
        const src = sanitizeImageSrc(el.getAttribute('src'));
        if (!src) return null;
        return (
          <img
            key={key}
            src={src}
            alt={el.getAttribute('alt') || blogTitle || 'Article illustration'}
            title={el.getAttribute('title') || undefined}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full max-h-[420px] object-cover rounded-xl border border-gray-200 my-4"
          />
        );
      }
      case 'FIGURE':
        return <figure key={key} className="my-4 space-y-1.5">{children}</figure>;
      case 'FIGCAPTION':
        return <figcaption key={key} className="text-xs text-slate-500 text-center">{children}</figcaption>;
      case 'A': {
        const safeHref = sanitizeHref(el.getAttribute('href'));
        if (!safeHref) return <span key={key}>{children}</span>;
        const isExternal = safeHref.startsWith('http');
        return (
          <a
            key={key}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            style={inlineTextStyle}
            className={`${inlineTextStyle?.color ? '' : 'text-[#1a315b]'} font-semibold underline hover:text-amber-600`}
          >
            {children}
          </a>
        );
      }
      case 'P': {
        const nonEmptyNodes = Array.from(el.childNodes).filter((n) => {
          if (n.nodeType === Node.TEXT_NODE) return (n.textContent || '').trim().length > 0;
          if (n.nodeType === Node.ELEMENT_NODE && (n as Element).tagName.toUpperCase() === 'BR') {
            return false;
          }
          return true;
        });
        if (
          nonEmptyNodes.length === 1 &&
          nonEmptyNodes[0].nodeType === Node.ELEMENT_NODE &&
          (nonEmptyNodes[0] as Element).tagName.toUpperCase() === 'IMG'
        ) {
          return <React.Fragment key={key}>{children}</React.Fragment>;
        }
        return (
          <p
            key={key}
            style={inlineTextStyle}
            className="text-sm sm:text-base text-slate-700 leading-relaxed"
          >
            {children}
          </p>
        );
      }
      default:
        return (
          <div key={key} style={inlineTextStyle} className="space-y-2">
            {children}
          </div>
        );
    }
  };

  const looksLikeHtml =
    /<(p|h[1-6]|ul|ol|li|strong|b|em|i|u|s|strike|font|br|blockquote|div|span|a|table|img|hr)\b[^>]*>/i.test(
      trimmed
    );

  if (looksLikeHtml && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const nodes = Array.from(doc.body.childNodes).map((node, idx) =>
      renderSafeDomNode(node, `html-${idx}`)
    );
    return <div className="space-y-3">{nodes}</div>;
  }

  const blocks = parseBlogContentBlocks(trimmed);
  let mdHeadingCounter = 0;

  return (
    <div className="space-y-4">
      <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
        {blocks.paragraphs.map((p, idx) => {
          if (/^####\s+/.test(p)) {
            const text = p.replace(/^####\s+/, '');
            const id = slugifyHeadingId(text, mdHeadingCounter++);
            return (
              <h4 id={id} key={idx} className="text-base font-semibold text-[#13294b] pt-2 scroll-mt-24">
                {text}
              </h4>
            );
          }
          if (/^###\s+/.test(p)) {
            const text = p.replace(/^###\s+/, '');
            const id = slugifyHeadingId(text, mdHeadingCounter++);
            return (
              <h3 id={id} key={idx} className="text-lg sm:text-xl font-semibold text-[#13294b] pt-3 scroll-mt-24">
                {text}
              </h3>
            );
          }
          if (/^##\s+/.test(p)) {
            const text = p.replace(/^##\s+/, '');
            const id = slugifyHeadingId(text, mdHeadingCounter++);
            return (
              <h2 id={id} key={idx} className="text-xl sm:text-2xl font-bold text-[#13294b] pt-4 scroll-mt-24">
                {text}
              </h2>
            );
          }
          return <p key={idx}>{p}</p>;
        })}
      </div>

      {blocks.highlights.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
          <h4 className="text-sm font-semibold text-[#1a315b]">Key Takeaways</h4>
          <ul className="space-y-1.5">
            {blocks.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

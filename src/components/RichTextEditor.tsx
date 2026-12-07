import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Baseline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Outdent,
  Indent,
  Link2,
  Unlink,
  Image as ImageIcon,
  Table as TableIcon,
  HelpCircle,
  FileText,
  Code2,
  Maximize2,
  Minimize2,
  Eye,
  RemoveFormatting,
  ChevronDown,
  X,
} from 'lucide-react';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';

interface RichTextEditorProps {
  value: string;
  onChange: (nextHtml: string) => void;
  onOpenMediaPicker?: (insertUrlCallback: (url: string, alt: string, title: string) => void) => void;
  onUploadImageFile?: (file: File) => Promise<{ ok: boolean; url?: string; error?: string }>;
  defaultCourse?: string;
  onInsertFaqClick?: () => void;
  onTogglePreview?: () => void;
}

const SAFE_EDITOR_TAGS = new Set([
  'P',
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
  'BLOCKQUOTE',
  'A',
  'IMG',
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

function escapeHtmlSafe(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TEXT_COLOR_PALETTE = [
  { label: 'Default', value: 'reset', swatch: '#1e293b' },
  { label: 'Dark Slate', value: '#0f172a', swatch: '#0f172a' },
  { label: 'Navy Blue', value: '#13294b', swatch: '#13294b' },
  { label: 'Crimson Red', value: '#dc2626', swatch: '#dc2626' },
  { label: 'Royal Blue', value: '#2563eb', swatch: '#2563eb' },
  { label: 'Emerald', value: '#059669', swatch: '#059669' },
  { label: 'Amber', value: '#d97706', swatch: '#d97706' },
  { label: 'Orange', value: '#ea580c', swatch: '#ea580c' },
  { label: 'Purple', value: '#7c3aed', swatch: '#7c3aed' },
  { label: 'Muted Gray', value: '#475569', swatch: '#475569' },
];

const HIGHLIGHT_COLOR_PALETTE = [
  { label: 'No Highlight', value: 'transparent', swatch: '#ffffff' },
  { label: 'Yellow', value: '#fef08a', swatch: '#fef08a' },
  { label: 'Mint Green', value: '#bbf7d0', swatch: '#bbf7d0' },
  { label: 'Sky Blue', value: '#bfdbfe', swatch: '#bfdbfe' },
  { label: 'Soft Pink', value: '#fbcfe8', swatch: '#fbcfe8' },
  { label: 'Peach', value: '#fed7aa', swatch: '#fed7aa' },
  { label: 'Lavender', value: '#e9d5ff', swatch: '#e9d5ff' },
];

function sanitizeCssColorValue(raw: string | null): string | null {
  if (!raw) return null;
  const val = raw.trim();
  if (/^#[0-9a-f]{3,8}$/i.test(val)) return val;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(val)) {
    return val;
  }
  if (val.toLowerCase() === 'transparent' || /^[a-z]{3,20}$/i.test(val)) {
    return val.toLowerCase();
  }
  return null;
}

function normalizeEditorUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'https://' || trimmed === 'http://') return null;
  if (trimmed.startsWith('#') && trimmed.length > 1) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  const candidate =
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function buildLeadFormPreviewInnerHtml(
  title: string,
  subtitle: string,
  buttonText: string
): string {
  const safeTitle = escapeHtmlSafe(title || 'Get Free Counseling');
  const safeSubtitle = escapeHtmlSafe(subtitle);
  const safeBtn = escapeHtmlSafe(buttonText || 'Apply Now');
  return [
    '<div class="cms-lead-glow"></div>',
    '<div class="cms-lead-inner">',
    '<div class="cms-lead-topbar">',
    '<span class="cms-lead-badge">Embedded Lead Form Block (Live on Blog)</span>',
    '<div class="cms-lead-actions">',
    '<button type="button" data-lead-action="edit" class="cms-lead-action-btn">Edit</button>',
    '<button type="button" data-lead-action="delete" class="cms-lead-action-btn cms-lead-action-delete">Remove</button>',
    '</div>',
    '</div>',
    `<p class="cms-lead-title">${safeTitle}</p>`,
    safeSubtitle ? `<p class="cms-lead-subtitle">${safeSubtitle}</p>` : '',
    '<div class="cms-lead-grid">',
    '<div class="cms-lead-field">Your Name *</div>',
    '<div class="cms-lead-field">Phone Number *</div>',
    '<div class="cms-lead-field">Email Address *</div>',
    '<div class="cms-lead-field cms-lead-select-field"><span>Select Course *</span><span>&#9662;</span></div>',
    '</div>',
    `<div class="cms-lead-btn">${safeBtn}</div>`,
    '</div>',
  ].join('');
}

export function sanitizeHtmlForEditor(rawHtml: string): string {
  const input = (rawHtml || '').trim();
  if (!input) return '';
  if (typeof DOMParser === 'undefined') return input;

  const looksLikeHtml =
    /<(p|h[1-6]|ul|ol|li|strong|b|em|i|u|s|strike|font|br|blockquote|div|span|a|table|img|hr|meta|html|body)\b[^>]*>/i.test(
      input
    );
  if (!looksLikeHtml) {
    return input
      .split(/\n{2,}/)
      .map((para) => {
        const trimmed = para.trim();
        if (/^####\s+/.test(trimmed)) return `<h4>${trimmed.replace(/^####\s+/, '')}</h4>`;
        if (/^###\s+/.test(trimmed)) return `<h3>${trimmed.replace(/^###\s+/, '')}</h3>`;
        if (/^##\s+/.test(trimmed)) return `<h2>${trimmed.replace(/^##\s+/, '')}</h2>`;
        return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
      })
      .join('');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(input, 'text/html');

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
        continue;
      }
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as Element;
        const tag = el.tagName.toUpperCase();
        if (
          tag === 'SCRIPT' ||
          tag === 'STYLE' ||
          tag === 'IFRAME' ||
          tag === 'OBJECT' ||
          tag === 'EMBED' ||
          tag === 'SVG'
        ) {
          el.remove();
          continue;
        }
        if (tag === 'FONT') {
          const span = doc.createElement('span');
          const safeFontColor = sanitizeCssColorValue(el.getAttribute('color'));
          if (safeFontColor) {
            span.setAttribute('style', `color: ${safeFontColor}`);
          }
          while (el.firstChild) span.appendChild(el.firstChild);
          el.replaceWith(span);
          cleanNode(span);
          continue;
        }
        if (!SAFE_EDITOR_TAGS.has(tag)) {
          const frag = doc.createDocumentFragment();
          while (el.firstChild) frag.appendChild(el.firstChild);
          el.replaceWith(frag);
          cleanNode(node);
          continue;
        }

        const allowedAttrs = new Set([
          'href',
          'src',
          'alt',
          'title',
          'style',
          'class',
          'contenteditable',
          'data-cms-block',
          'data-cta-text',
          'data-form-title',
          'data-form-subtitle',
          'data-button-text',
          'data-course',
        ]);
        for (const attr of Array.from(el.attributes)) {
          const attrName = attr.name.toLowerCase();
          if (!allowedAttrs.has(attrName) || attrName.startsWith('on')) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (attrName === 'class') {
            const safeClasses = attr.value
              .split(/\s+/)
              .filter((c) => /^cms-[a-z0-9-]+$/i.test(c));
            if (safeClasses.length > 0) {
              el.setAttribute('class', safeClasses.join(' '));
            } else {
              el.removeAttribute('class');
            }
          }
          if (attrName === 'contenteditable') {
            if (attr.value !== 'false') el.removeAttribute('contenteditable');
          }
          if (attrName === 'href' || attrName === 'src') {
            const val = attr.value.trim();
            const isSafe =
              val.startsWith('/') ||
              val.startsWith('#') ||
              /^https?:\/\//i.test(val);
            if (!isSafe) el.removeAttribute(attr.name);
          }
          if (attrName === 'style') {
            const alignMatch = attr.value.match(/text-align\s*:\s*(left|center|right|justify)/i);
            const colorMatch = attr.value.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
            const bgMatch = attr.value.match(/(?:^|;)\s*background-color\s*:\s*([^;]+)/i);
            const styles: string[] = [];
            if (alignMatch) styles.push(`text-align: ${alignMatch[1].toLowerCase()}`);
            if (colorMatch) {
              const safeColor = sanitizeCssColorValue(colorMatch[1]);
              if (safeColor) styles.push(`color: ${safeColor}`);
            }
            if (bgMatch) {
              const safeBg = sanitizeCssColorValue(bgMatch[1]);
              if (
                safeBg &&
                safeBg !== 'transparent' &&
                !/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(safeBg)
              ) {
                styles.push(`background-color: ${safeBg}`);
              }
            }
            if (styles.length > 0) {
              el.setAttribute('style', styles.join('; '));
            } else {
              el.removeAttribute('style');
            }
          }
        }

        if (el.getAttribute('data-cms-block') === 'lead-form') {
          const titleAttr = el.getAttribute('data-form-title') || 'Get Free Counseling';
          const subtitleAttr = el.getAttribute('data-form-subtitle') || '';
          const btnAttr = el.getAttribute('data-button-text') || 'Apply Now';
          el.setAttribute('contenteditable', 'false');
          el.setAttribute('class', 'cms-lead-card');
          el.innerHTML = buildLeadFormPreviewInnerHtml(titleAttr, subtitleAttr, btnAttr);
          continue;
        }

        cleanNode(el);
      }
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}

function countPlainWords(html: string): number {
  const text = (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  onOpenMediaPicker,
  onUploadImageFile,
  defaultCourse = '',
  onInsertFaqClick,
  onTogglePreview,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorShellRef = useRef<HTMLDivElement>(null);
  const linkUrlInputRef = useRef<HTMLInputElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [blockType, setBlockType] = useState<'p' | 'h2' | 'h3' | 'h4'>('p');
  const [helpOpen, setHelpOpen] = useState(false);

  const [textColorMenuOpen, setTextColorMenuOpen] = useState(false);
  const [highlightMenuOpen, setHighlightMenuOpen] = useState(false);
  const [activeTextColor, setActiveTextColor] = useState('#dc2626');
  const [activeHighlightColor, setActiveHighlightColor] = useState('#fef08a');

  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkHasSelection, setLinkHasSelection] = useState(false);
  const [linkSelectedPreview, setLinkSelectedPreview] = useState('');
  const [linkUrlInput, setLinkUrlInput] = useState('https://');
  const [linkTextInput, setLinkTextInput] = useState('');
  const [linkError, setLinkError] = useState('');

  const [imagePromptOpen, setImagePromptOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageAltInput, setImageAltInput] = useState('');
  const [imageError, setImageError] = useState('');
  const [uploadingInlineImage, setUploadingInlineImage] = useState(false);
  const [editorImageNotice, setEditorImageNotice] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [leadFormPromptOpen, setLeadFormPromptOpen] = useState(false);
  const [leadFormTitle, setLeadFormTitle] = useState('');
  const [leadFormSubtitle, setLeadFormSubtitle] = useState('');
  const [leadFormButtonText, setLeadFormButtonText] = useState('');
  const [editingLeadCardEl, setEditingLeadCardEl] = useState<HTMLElement | null>(null);

  const lastExternalValue = useRef<string>('');
  const prevSourceModeRef = useRef<boolean>(false);
  const savedRangeRef = useRef<Range | null>(null);
  const wordCount = useMemo(() => countPlainWords(value), [value]);

  const captureEditorSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      const anchorEl =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;
      const blockEl = anchorEl?.closest('h2, h3, h4, p') as HTMLElement | null;
      if (blockEl && editorRef.current.contains(blockEl)) {
        const tag = blockEl.tagName.toLowerCase();
        if (tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p') {
          setBlockType(tag);
        }
      }
    }
  };

  const ensureEditableParagraph = (placeCaretAtEnd = false) => {
    const el = editorRef.current;
    if (!el) return;

    if (!el.firstChild) {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      el.appendChild(p);
    }

    const firstEl = el.firstElementChild as HTMLElement | null;
    if (firstEl && firstEl.getAttribute('contenteditable') === 'false') {
      const pBefore = document.createElement('p');
      pBefore.innerHTML = '<br>';
      el.insertBefore(pBefore, firstEl);
    }

    const lastEl = el.lastElementChild as HTMLElement | null;
    let tailP: HTMLElement | null = null;
    if (!lastEl || lastEl.getAttribute('contenteditable') === 'false') {
      tailP = document.createElement('p');
      tailP.innerHTML = '<br>';
      el.appendChild(tailP);
    } else if (lastEl.tagName === 'P' && lastEl.innerHTML === '') {
      lastEl.innerHTML = '<br>';
      tailP = lastEl;
    } else {
      tailP = lastEl;
    }

    if (placeCaretAtEnd && tailP) {
      el.focus({ preventScroll: true });
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(tailP);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
        savedRangeRef.current = range.cloneRange();
      }
    }
  };

  useEffect(() => {
    const returningFromSource = prevSourceModeRef.current && !sourceMode;
    prevSourceModeRef.current = sourceMode;

    if (!sourceMode && editorRef.current && (value !== lastExternalValue.current || returningFromSource)) {
      const sanitized = sanitizeHtmlForEditor(value);
      if (editorRef.current.innerHTML !== sanitized) {
        editorRef.current.innerHTML = sanitized;
      }
      lastExternalValue.current = value;
    }
  }, [value, sourceMode]);

  useEffect(() => {
    const handleSelectionChange = () => {
      if (sourceMode) return;
      captureEditorSelection();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [sourceMode]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!editorShellRef.current?.contains(target)) {
        setActiveMenu(null);
        setTextColorMenuOpen(false);
        setHighlightMenuOpen(false);
        return;
      }
      if (!target?.closest('[data-rte-dropdown]')) {
        setActiveMenu(null);
        setTextColorMenuOpen(false);
        setHighlightMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setTextColorMenuOpen(false);
        setHighlightMenuOpen(false);
        setLinkPromptOpen(false);
        setImagePromptOpen(false);
        setLeadFormPromptOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const emitRawInput = () => {
    if (!editorRef.current) return;
    const raw = editorRef.current.innerHTML;
    const cleaned =
      raw === '<p><br></p>' || raw === '<br>' || raw === '<div><br></div>' ? '' : raw;
    lastExternalValue.current = cleaned;
    onChange(cleaned);
  };

  const emitChange = () => {
    if (!editorRef.current) return;
    const rawHtml = sanitizeHtmlForEditor(editorRef.current.innerHTML);
    const hasMeaningfulContent =
      /<(img|table|hr)\b/i.test(rawHtml) ||
      /data-cms-block\s*=/i.test(rawHtml) ||
      rawHtml.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim().length > 0;
    const html = hasMeaningfulContent ? rawHtml : '';
    if (!html && editorRef.current.innerHTML !== '') {
      editorRef.current.innerHTML = '';
    }
    lastExternalValue.current = html;
    onChange(html);
  };

  const restoreSavedSelection = (): Selection | null => {
    const container = editorRef.current;
    if (!container) return null;
    const activeEl = document.activeElement;
    const wasFocusedOutside = !activeEl || !container.contains(activeEl);
    container.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (
      savedRangeRef.current &&
      container.contains(savedRangeRef.current.commonAncestorContainer) &&
      (wasFocusedOutside ||
        !savedRangeRef.current.collapsed ||
        !sel ||
        sel.rangeCount === 0 ||
        !container.contains(sel.anchorNode))
    ) {
      sel?.removeAllRanges();
      sel?.addRange(savedRangeRef.current);
    }
    return window.getSelection();
  };

  const runExec = (cmd: string, arg?: string, options?: { keepMenuOpen?: boolean }) => {
    if (!options?.keepMenuOpen) {
      setActiveMenu(null);
      setTextColorMenuOpen(false);
      setHighlightMenuOpen(false);
    }
    if (sourceMode) return;
    const container = editorRef.current;
    if (!container) return;

    let sel: Selection | null = null;
    if (!container.firstChild) {
      ensureEditableParagraph(true);
      sel = window.getSelection();
    } else {
      sel = restoreSavedSelection();
    }

    if (cmd === 'unlink' && sel && sel.rangeCount > 0 && sel.isCollapsed) {
      const node = sel.anchorNode;
      const anchorEl =
        (node?.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node?.parentElement)?.closest(
          'a'
        ) as HTMLElement | null;
      if (anchorEl && container.contains(anchorEl)) {
        const r = document.createRange();
        r.selectNodeContents(anchorEl);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }

    const useCssStyle = cmd === 'foreColor' || cmd === 'hiliteColor';
    if (useCssStyle) {
      try {
        document.execCommand('styleWithCSS', false, 'true');
      } catch {
        // Ignore unsupported styleWithCSS
      }
    }

    let execArg = arg;
    if (cmd === 'formatBlock' && arg && !arg.startsWith('<')) {
      execArg = `<${arg}>`;
    }
    if (cmd === 'foreColor' && arg === 'reset') {
      execArg = '#1e293b';
    }

    document.execCommand(cmd, false, execArg);

    if (useCssStyle) {
      try {
        document.execCommand('styleWithCSS', false, 'false');
      } catch {
        // Ignore
      }
    }

    captureEditorSelection();
    emitChange();
  };

  const insertHtmlAtCursor = (snippet: string) => {
    setActiveMenu(null);
    setTextColorMenuOpen(false);
    setHighlightMenuOpen(false);
    if (sourceMode) {
      onChange(`${value}\n${snippet}`);
      return;
    }
    const container = editorRef.current;
    if (!container) return;
    const sel = restoreSavedSelection();
    const range =
      sel && sel.rangeCount > 0 && container.contains(sel.getRangeAt(0).commonAncestorContainer)
        ? sel.getRangeAt(0)
        : savedRangeRef.current && container.contains(savedRangeRef.current.commonAncestorContainer)
        ? savedRangeRef.current
        : null;

    if (range && sel) {
      range.deleteContents();
      const frag = range.createContextualFragment(snippet);
      const lastNode = frag.lastChild;
      range.insertNode(frag);
      if (lastNode) {
        const after = document.createRange();
        after.setStartAfter(lastNode);
        after.collapse(true);
        sel.removeAllRanges();
        sel.addRange(after);
        savedRangeRef.current = after;
      }
    } else {
      container.insertAdjacentHTML('beforeend', snippet);
    }
    emitChange();
  };

  const insertBlockAtCursor = (blockHtml: string) => {
    setActiveMenu(null);
    setTextColorMenuOpen(false);
    setHighlightMenuOpen(false);
    if (sourceMode) {
      onChange(`${value}\n${blockHtml}`);
      return;
    }
    const container = editorRef.current;
    if (!container) return;
    const sel = restoreSavedSelection();
    const range =
      sel && sel.rangeCount > 0 && container.contains(sel.getRangeAt(0).commonAncestorContainer)
        ? sel.getRangeAt(0)
        : savedRangeRef.current && container.contains(savedRangeRef.current.commonAncestorContainer)
        ? savedRangeRef.current
        : null;

    const temp = document.createElement('div');
    temp.innerHTML = blockHtml;
    const nodes = Array.from(temp.childNodes);
    const frag = document.createDocumentFragment();
    let lastInserted: ChildNode | null = null;
    for (const n of nodes) {
      lastInserted = n;
      frag.appendChild(n);
    }

    if (range && sel) {
      if (!range.collapsed) {
        range.deleteContents();
      }
      const startEl =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;
      const topBlock = startEl?.closest('p, h1, h2, h3, h4, blockquote, ul, ol, table, [data-cms-block]') as HTMLElement | null;
      if (topBlock && topBlock.parentNode === container) {
        topBlock.after(frag);
      } else {
        container.appendChild(frag);
      }
    } else {
      container.appendChild(frag);
    }

    ensureEditableParagraph(false);
    if (sel && lastInserted && container.contains(lastInserted)) {
      const targetCaretEl =
        lastInserted.nextSibling instanceof HTMLElement
          ? lastInserted.nextSibling
          : (container.lastElementChild as HTMLElement | null);
      if (targetCaretEl) {
        const after = document.createRange();
        after.selectNodeContents(targetCaretEl);
        after.collapse(false);
        sel.removeAllRanges();
        sel.addRange(after);
        savedRangeRef.current = after;
      }
    }
    emitChange();
  };

  const handleInsertTable = () => {
    const tableHtml = `<table><thead><tr><th>Parameter</th><th>Details</th><th>Eligibility / Highlight</th></tr></thead><tbody><tr><td>Duration</td><td>2 Years (4 Semesters)</td><td>UGC-Entitled</td></tr><tr><td>Learning Mode</td><td>100% Online Live + Recorded</td><td>Zero-Cost EMI Available</td></tr></tbody></table><p><br></p>`;
    insertBlockAtCursor(tableHtml);
  };

  const openLeadFormModal = (existingCard: HTMLElement | null = null) => {
    captureEditorSelection();
    setActiveMenu(null);
    setTextColorMenuOpen(false);
    setHighlightMenuOpen(false);
    setLinkPromptOpen(false);
    setImagePromptOpen(false);
    if (existingCard) {
      setEditingLeadCardEl(existingCard);
      setLeadFormTitle(existingCard.getAttribute('data-form-title') || '');
      setLeadFormSubtitle(existingCard.getAttribute('data-form-subtitle') || '');
      setLeadFormButtonText(existingCard.getAttribute('data-button-text') || '');
    } else {
      setEditingLeadCardEl(null);
      setLeadFormTitle('');
      setLeadFormSubtitle('');
      setLeadFormButtonText('');
    }
    setLeadFormPromptOpen(true);
  };

  const handleInsertLeadForm = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!leadFormPromptOpen) return;
    const cleanTitle = leadFormTitle.trim() || 'Get Free Counseling';
    const cleanSubtitle = leadFormSubtitle.trim();
    const cleanButton = leadFormButtonText.trim() || 'Apply Now';
    const safeCourse = escapeHtmlSafe(defaultCourse.trim());
    const safeTitle = escapeHtmlSafe(cleanTitle);
    const safeSubtitle = escapeHtmlSafe(cleanSubtitle);
    const safeButton = escapeHtmlSafe(cleanButton);
    const existingBlock =
      editingLeadCardEl && editorRef.current?.contains(editingLeadCardEl)
        ? editingLeadCardEl
        : null;

    setEditingLeadCardEl(null);
    setLeadFormPromptOpen(false);
    setLeadFormTitle('');
    setLeadFormSubtitle('');
    setLeadFormButtonText('');

    if (existingBlock) {
      existingBlock.setAttribute('data-form-title', cleanTitle);
      existingBlock.setAttribute('data-form-subtitle', cleanSubtitle);
      existingBlock.setAttribute('data-button-text', cleanButton);
      if (defaultCourse.trim()) {
        existingBlock.setAttribute('data-course', defaultCourse.trim());
      }
      existingBlock.setAttribute('class', 'cms-lead-card');
      existingBlock.setAttribute('contenteditable', 'false');
      existingBlock.innerHTML = buildLeadFormPreviewInnerHtml(
        cleanTitle,
        cleanSubtitle,
        cleanButton
      );
      ensureEditableParagraph(false);
      emitChange();
    } else {
      const innerPreview = buildLeadFormPreviewInnerHtml(cleanTitle, cleanSubtitle, cleanButton);
      const html = `<div data-cms-block="lead-form" data-form-title="${safeTitle}" data-form-subtitle="${safeSubtitle}" data-button-text="${safeButton}" data-course="${safeCourse}" contenteditable="false" class="cms-lead-card">${innerPreview}</div><p><br></p>`;
      insertBlockAtCursor(html);
    }
  };

  const openLinkPrompt = () => {
    captureEditorSelection();
    setActiveMenu(null);
    setTextColorMenuOpen(false);
    setHighlightMenuOpen(false);
    setImagePromptOpen(false);
    setLeadFormPromptOpen(false);
    setLinkError('');

    const container = editorRef.current;
    const sel = window.getSelection();
    const activeRange =
      sel && sel.rangeCount > 0 && container?.contains(sel.getRangeAt(0).commonAncestorContainer)
        ? sel.getRangeAt(0)
        : savedRangeRef.current && container?.contains(savedRangeRef.current.commonAncestorContainer)
        ? savedRangeRef.current
        : null;

    const selectedText = activeRange && !activeRange.collapsed ? activeRange.toString().trim() : '';
    const anchorNode = activeRange?.startContainer;
    const enclosingAnchor =
      (anchorNode?.nodeType === Node.ELEMENT_NODE
        ? (anchorNode as HTMLElement)
        : anchorNode?.parentElement)?.closest('a') as HTMLAnchorElement | null;

    setLinkHasSelection(Boolean(selectedText));
    setLinkSelectedPreview(selectedText);
    setLinkTextInput(selectedText || enclosingAnchor?.textContent?.trim() || '');
    setLinkUrlInput(enclosingAnchor?.getAttribute('href') || 'https://');
    setLinkPromptOpen(true);

    setTimeout(() => {
      linkUrlInputRef.current?.focus();
      linkUrlInputRef.current?.select();
    }, 20);
  };

  const insertUploadedImage = (url: string, alt: string, title: string) => {
    const safeUrl = escapeHtmlSafe(url);
    const safeAlt = escapeHtmlSafe(alt || UNIVERSITY_BRAND.universityName);
    const safeTitle = escapeHtmlSafe(title || alt || UNIVERSITY_BRAND.universityName);
    insertBlockAtCursor(`<p><img src="${safeUrl}" alt="${safeAlt}" title="${safeTitle}" /></p><p><br></p>`);
  };

  const handleInlineImageFileUpload = async (file: File) => {
    if (!onUploadImageFile) {
      setEditorImageNotice({
        type: 'err',
        msg: 'Use the Image button in the toolbar to upload and insert images.',
      });
      return;
    }
    setEditorImageNotice(null);
    setUploadingInlineImage(true);
    try {
      const result = await onUploadImageFile(file);
      if (!result.ok || !result.url) {
        setEditorImageNotice({ type: 'err', msg: result.error || 'Could not upload image.' });
        return;
      }
      const cleanName = (file.name || '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      insertUploadedImage(
        result.url,
        cleanName || UNIVERSITY_BRAND.universityName,
        cleanName || UNIVERSITY_BRAND.universityName
      );
      setEditorImageNotice({ type: 'ok', msg: 'Image uploaded and inserted into article.' });
      setTimeout(() => setEditorImageNotice(null), 3000);
    } finally {
      setUploadingInlineImage(false);
    }
  };

  const openImagePromptOrPicker = () => {
    captureEditorSelection();
    setActiveMenu(null);
    setTextColorMenuOpen(false);
    setHighlightMenuOpen(false);
    setEditorImageNotice(null);
    if (onOpenMediaPicker) {
      onOpenMediaPicker((url, alt, title) => {
        insertUploadedImage(url, alt, title);
      });
    } else {
      setImageError('');
      setImagePromptOpen((v) => !v);
      setLinkPromptOpen(false);
      setLeadFormPromptOpen(false);
    }
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedUrl = normalizeEditorUrl(linkUrlInput);
    if (!normalizedUrl) {
      setLinkError('Please enter a valid URL (e.g. https://amityonline.com or /blogs/...).');
      return;
    }

    setLinkError('');

    if (sourceMode) {
      const text = escapeHtmlSafe(linkTextInput.trim() || normalizedUrl);
      onChange(`${value}\n<a href="${escapeHtmlSafe(normalizedUrl)}">${text}</a>`);
      setLinkPromptOpen(false);
      setLinkHasSelection(false);
      setLinkSelectedPreview('');
      setLinkUrlInput('https://');
      setLinkTextInput('');
      return;
    }

    const container = editorRef.current;
    if (linkHasSelection && container) {
      const sel = restoreSavedSelection();
      const selRange =
        sel && sel.rangeCount > 0 && container.contains(sel.getRangeAt(0).commonAncestorContainer)
          ? sel.getRangeAt(0)
          : null;
      const savedFallback =
        savedRangeRef.current &&
        !savedRangeRef.current.collapsed &&
        container.contains(savedRangeRef.current.commonAncestorContainer)
          ? savedRangeRef.current
          : null;
      const activeRange =
        selRange && !selRange.collapsed ? selRange : savedFallback;
      if (activeRange && sel) {
        sel.removeAllRanges();
        sel.addRange(activeRange);
        document.execCommand('createLink', false, normalizedUrl);
        captureEditorSelection();
        emitChange();
        setLinkPromptOpen(false);
        setLinkHasSelection(false);
        setLinkSelectedPreview('');
        setLinkUrlInput('https://');
        setLinkTextInput('');
        return;
      }
    }

    const fallbackText =
      (linkHasSelection ? linkSelectedPreview : '') || linkTextInput.trim() || normalizedUrl;
    const text = escapeHtmlSafe(fallbackText);
    insertHtmlAtCursor(`<a href="${escapeHtmlSafe(normalizedUrl)}">${text}</a>`);
    setLinkPromptOpen(false);
    setLinkHasSelection(false);
    setLinkSelectedPreview('');
    setLinkUrlInput('https://');
    setLinkTextInput('');
  };

  const handleInsertImageUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedSrc = normalizeEditorUrl(imageUrlInput);
    if (!normalizedSrc || normalizedSrc.startsWith('#')) {
      setImageError('Please enter a valid image URL (https://... or /blog-images/...).');
      return;
    }
    setImageError('');
    const alt = imageAltInput.trim() || UNIVERSITY_BRAND.universityName;
    insertUploadedImage(normalizedSrc, alt, alt);
    setImagePromptOpen(false);
    setImageUrlInput('');
    setImageAltInput('');
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const pastedFiles = Array.from(e.clipboardData.files || []);
    const pastedImageFromFiles = pastedFiles.find(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name)
    );
    const pastedImageItem =
      !pastedImageFromFiles && e.clipboardData.items
        ? Array.from(e.clipboardData.items).find((item) => item.kind === 'file' && item.type.startsWith('image/'))
        : undefined;
    const imageFile = pastedImageFromFiles || pastedImageItem?.getAsFile() || null;

    if (imageFile) {
      e.preventDefault();
      void handleInlineImageFileUpload(imageFile);
      return;
    }

    e.preventDefault();
    const htmlData = e.clipboardData.getData('text/html');
    const textData = e.clipboardData.getData('text/plain');
    if (htmlData) {
      const cleaned = sanitizeHtmlForEditor(htmlData);
      if (cleaned) {
        document.execCommand('insertHTML', false, cleaned);
      } else if (textData) {
        document.execCommand('insertText', false, textData);
      }
    } else if (textData) {
      document.execCommand('insertText', false, textData);
    }
    captureEditorSelection();
    emitChange();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const droppedFiles = Array.from(e.dataTransfer?.files || []);
    const imageFile = droppedFiles.find(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name)
    );
    if (imageFile) {
      e.preventDefault();
      e.stopPropagation();
      void handleInlineImageFileUpload(imageFile);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey && e.key === '0') {
      e.preventDefault();
      setHelpOpen((v) => !v);
    }
  };

  const iconBtnClass =
    'p-1.5 rounded-md text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer inline-flex items-center justify-center';

  const menuDefs: Record<string, Array<{ label: string; action: () => void }>> = {
    File: [
      { label: 'Preview Article', action: () => onTogglePreview?.() },
      {
        label: 'Clear All Content',
        action: () => {
          savedRangeRef.current = null;
          setBlockType('p');
          onChange('');
        },
      },
    ],
    Edit: [
      { label: 'Undo', action: () => runExec('undo') },
      { label: 'Redo', action: () => runExec('redo') },
      { label: 'Select All', action: () => runExec('selectAll') },
    ],
    View: [
      { label: sourceMode ? 'Visual Editor' : 'HTML Source Code', action: () => setSourceMode((v) => !v) },
      { label: fullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor', action: () => setFullscreen((v) => !v) },
    ],
    Insert: [
      { label: 'Insert Link', action: openLinkPrompt },
      { label: 'Insert Image', action: openImagePromptOrPicker },
      { label: 'Insert Table', action: handleInsertTable },
      {
        label: 'Insert Apply Now Lead Form',
        action: () => openLeadFormModal(null),
      },
      { label: 'Insert Horizontal Line', action: () => insertBlockAtCursor('<hr /><p><br></p>') },
    ],
    Format: [
      { label: 'Bold', action: () => runExec('bold') },
      { label: 'Italic', action: () => runExec('italic') },
      { label: 'Underline', action: () => runExec('underline') },
      { label: 'Strikethrough', action: () => runExec('strikeThrough') },
      { label: 'Blockquote', action: () => runExec('formatBlock', 'blockquote') },
      { label: 'Clear Formatting', action: () => runExec('removeFormat') },
    ],
    Tools: [
      { label: 'Word Count Info', action: () => setHelpOpen(true) },
      { label: 'Toggle HTML Source', action: () => setSourceMode((v) => !v) },
    ],
    Table: [
      { label: 'Insert Comparison Table', action: handleInsertTable },
    ],
  };

  return (
    <div
      ref={editorShellRef}
      className={`border border-gray-200 rounded-xl bg-white shadow-2xs ${
        fullscreen ? 'fixed inset-4 z-50 flex flex-col shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* Row 1: Classic Menu Strip matching Screenshots 2 & 3 */}
      <div className="bg-white border-b border-gray-100 rounded-t-xl px-3 py-1.5 flex items-center justify-between gap-2 relative select-none">
        <div className="flex flex-wrap items-center gap-0.5 text-xs text-slate-700 font-medium">
          {Object.keys(menuDefs).map((menuName) => (
            <div key={menuName} className="relative" data-rte-dropdown>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setTextColorMenuOpen(false);
                  setHighlightMenuOpen(false);
                  setActiveMenu((prev) => (prev === menuName ? null : menuName));
                }}
                className={`px-2.5 py-1 rounded hover:bg-slate-100 cursor-pointer transition-colors ${
                  activeMenu === menuName ? 'bg-slate-100 text-slate-900' : ''
                }`}
              >
                {menuName}
              </button>
              {activeMenu === menuName && (
                <div className="absolute left-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-30">
                  {menuDefs[menuName].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setActiveMenu(null);
                        item.action();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {fullscreen && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setFullscreen(false)}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Exit Fullscreen</span>
          </button>
        )}
      </div>

      {/* Row 2: Undo/Redo, Heading Select, B/I/U/S, Colors */}
      <div className="bg-white border-b border-gray-100 px-2.5 py-1.5 flex flex-wrap items-center gap-1">
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('undo')} className={iconBtnClass} title="Undo">
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('redo')} className={iconBtnClass} title="Redo">
          <Redo2 className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <div className="relative">
          <select
            aria-label="Text block format"
            value={blockType}
            onMouseDown={captureEditorSelection}
            onChange={(e) => {
              const next = e.target.value as 'p' | 'h2' | 'h3' | 'h4';
              setBlockType(next);
              runExec('formatBlock', next);
            }}
            className="bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer pr-6"
          >
            <option value="p">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
        </div>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('bold')} className={iconBtnClass} title="Bold">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('italic')} className={iconBtnClass} title="Italic">
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('underline')} className={iconBtnClass} title="Underline">
          <Underline className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('strikeThrough')}
          className={iconBtnClass}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        {/* Text Color Picker Dropdown */}
        <div className="relative flex items-center" data-rte-dropdown>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runExec('foreColor', activeTextColor)}
            className={`${iconBtnClass} pr-1 rounded-r-none`}
            title="Apply Text Color"
          >
            <span className="flex flex-col items-center leading-none">
              <Baseline className="w-4 h-4" />
              <span
                className="w-4 h-0.5 rounded-full mt-0.5"
                style={{ backgroundColor: activeTextColor === 'reset' ? '#1e293b' : activeTextColor }}
              />
            </span>
          </button>
          <button
            type="button"
            aria-label="Choose text color"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              captureEditorSelection();
              setActiveMenu(null);
              setHighlightMenuOpen(false);
              setTextColorMenuOpen((v) => !v);
            }}
            className="px-0.5 py-1.5 rounded-r-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer inline-flex items-center"
            title="Choose Text Color"
          >
            <ChevronDown className="w-3 h-3" />
          </button>

          {textColorMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-52 bg-white border border-gray-200 rounded-xl shadow-xl p-2.5 z-30 space-y-2">
              <p className="text-[11px] font-semibold text-slate-600">Text Color</p>
              <div className="grid grid-cols-5 gap-1.5">
                {TEXT_COLOR_PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setActiveTextColor(c.value);
                      runExec('foreColor', c.value);
                    }}
                    className={`w-7 h-7 rounded-lg border cursor-pointer flex items-center justify-center transition-transform hover:scale-105 ${
                      activeTextColor === c.value ? 'ring-2 ring-[#13294b] border-white' : 'border-gray-200'
                    }`}
                    style={{ backgroundColor: c.swatch }}
                  >
                    {c.value === 'reset' && <span className="text-[9px] font-bold text-white">A</span>}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-100 text-[11px]">
                <label
                  onMouseDown={captureEditorSelection}
                  className="inline-flex items-center gap-1.5 text-slate-600 font-medium cursor-pointer"
                >
                  <input
                    type="color"
                    value={activeTextColor === 'reset' ? '#1e293b' : activeTextColor}
                    onChange={(e) => {
                      const chosen = e.target.value;
                      setActiveTextColor(chosen);
                      runExec('foreColor', chosen, { keepMenuOpen: true });
                    }}
                    className="w-5 h-5 border-0 p-0 bg-transparent cursor-pointer"
                  />
                  <span>Custom Color</span>
                </label>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setActiveTextColor('reset');
                    runExec('foreColor', 'reset');
                  }}
                  className="text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Highlight Color Picker Dropdown */}
        <div className="relative flex items-center" data-rte-dropdown>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runExec('hiliteColor', activeHighlightColor)}
            className={`${iconBtnClass} pr-1 rounded-r-none`}
            title="Apply Background Highlight"
          >
            <span className="flex flex-col items-center leading-none">
              <Highlighter className="w-4 h-4" />
              <span
                className="w-4 h-0.5 rounded-full mt-0.5 border border-gray-300"
                style={{ backgroundColor: activeHighlightColor }}
              />
            </span>
          </button>
          <button
            type="button"
            aria-label="Choose highlight color"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              captureEditorSelection();
              setActiveMenu(null);
              setTextColorMenuOpen(false);
              setHighlightMenuOpen((v) => !v);
            }}
            className="px-0.5 py-1.5 rounded-r-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer inline-flex items-center"
            title="Choose Background Highlight"
          >
            <ChevronDown className="w-3 h-3" />
          </button>

          {highlightMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-48 bg-white border border-gray-200 rounded-xl shadow-xl p-2.5 z-30 space-y-2">
              <p className="text-[11px] font-semibold text-slate-600">Highlight Color</p>
              <div className="grid grid-cols-4 gap-1.5">
                {HIGHLIGHT_COLOR_PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setActiveHighlightColor(c.value);
                      runExec('hiliteColor', c.value);
                    }}
                    className={`w-7 h-7 rounded-lg border cursor-pointer flex items-center justify-center transition-transform hover:scale-105 ${
                      activeHighlightColor === c.value ? 'ring-2 ring-[#13294b] border-white' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: c.swatch }}
                  >
                    {c.value === 'transparent' && (
                      <span className="text-[10px] font-bold text-slate-500">✕</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('justifyLeft')} className={iconBtnClass} title="Align Left">
          <AlignLeft className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('justifyCenter')} className={iconBtnClass} title="Align Center">
          <AlignCenter className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('justifyRight')} className={iconBtnClass} title="Align Right">
          <AlignRight className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('justifyFull')} className={iconBtnClass} title="Justify">
          <AlignJustify className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('insertUnorderedList')}
          className={iconBtnClass}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('insertOrderedList')}
          className={iconBtnClass}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('outdent')} className={iconBtnClass} title="Decrease Indent">
          <Outdent className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('indent')} className={iconBtnClass} title="Increase Indent">
          <Indent className="w-4 h-4" />
        </button>
      </div>

      {/* Row 3: Link, Unlink, Image, Table, ? FAQ Block, Lead Form */}
      <div className="bg-white border-b border-gray-100 px-2.5 py-1.5 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (linkPromptOpen) {
              setLinkPromptOpen(false);
            } else {
              openLinkPrompt();
            }
          }}
          className={`${iconBtnClass} ${linkPromptOpen ? 'bg-slate-100 text-slate-900' : ''}`}
          title="Insert Link"
        >
          <Link2 className="w-4 h-4" />
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => runExec('unlink')} className={iconBtnClass} title="Remove Link">
          <Unlink className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={openImagePromptOrPicker}
          className={iconBtnClass}
          title="Insert Image"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleInsertTable}
          className={iconBtnClass}
          title="Insert Table"
        >
          <TableIcon className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            captureEditorSelection();
            if (onInsertFaqClick) {
              onInsertFaqClick();
            } else {
              insertBlockAtCursor(
                `<h3>Frequently Asked Questions</h3><p><strong>Q: Is this online degree UGC-entitled?</strong><br>Yes, all online degree programs are 100% UGC-entitled.</p><p><br></p>`
              );
            }
          }}
          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
          title="Add FAQ Block"
        >
          <HelpCircle className="w-4 h-4 text-slate-700" />
          <span>FAQ Block</span>
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => openLeadFormModal(null)}
          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
          title="Insert Lead Capture Form"
        >
          <FileText className="w-4 h-4 text-slate-700" />
          <span>Lead Form</span>
        </button>
      </div>

      {/* Row 4: Source <>, Fullscreen, Preview Eye, Clear Formatting Tx */}
      <div className="bg-white border-b border-gray-200 px-2.5 py-1.5 flex items-center gap-1">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setSourceMode((prev) => !prev)}
          className={`${iconBtnClass} ${sourceMode ? 'bg-slate-900 text-white hover:bg-slate-800 hover:text-white' : ''}`}
          title="Toggle HTML Source Code"
        >
          <Code2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setFullscreen((prev) => !prev)}
          className={`${iconBtnClass} ${fullscreen ? 'bg-slate-200 text-slate-900' : ''}`}
          title="Toggle Fullscreen"
        >
          {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onTogglePreview?.()}
          className={iconBtnClass}
          title="Preview Article"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('removeFormat')}
          className={iconBtnClass}
          title="Clear Formatting"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>
      </div>

      {/* Inline Tool Popovers */}
      {linkPromptOpen && (
        <form
          onSubmit={handleInsertLink}
          className="bg-slate-50 border-b border-gray-200 px-3 py-2.5 space-y-1.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            {linkHasSelection ? (
              <span className="px-2.5 py-1 rounded-md bg-white border border-gray-200 text-slate-700 font-medium max-w-[240px] truncate">
                Text: &ldquo;{linkSelectedPreview}&rdquo;
              </span>
            ) : (
              <input
                type="text"
                placeholder="Link text (e.g. Apply Now)"
                value={linkTextInput}
                onChange={(e) => setLinkTextInput(e.target.value)}
                className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
              />
            )}
            <input
              ref={linkUrlInputRef}
              type="text"
              placeholder="Paste URL (https://... or /programs/mba/)"
              value={linkUrlInput}
              onChange={(e) => {
                setLinkUrlInput(e.target.value);
                if (linkError) setLinkError('');
              }}
              className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs flex-1 min-w-[200px] focus:outline-none focus:border-[#13294b]"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white font-semibold cursor-pointer">
              {linkHasSelection ? 'Apply Link' : 'Insert Link'}
            </button>
            <button
              type="button"
              onClick={() => {
                setLinkPromptOpen(false);
                setLinkError('');
              }}
              className="px-2 py-1 text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          {linkError && <p className="text-[11px] text-red-600 font-medium">{linkError}</p>}
        </form>
      )}

      {imagePromptOpen && (
        <form
          onSubmit={handleInsertImageUrl}
          className="bg-slate-50 border-b border-gray-200 px-3 py-2.5 space-y-1.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Image URL (https:// or /blog-images/...)"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                if (imageError) setImageError('');
              }}
              className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs flex-1 min-w-[180px]"
            />
            <input
              type="text"
              placeholder="Alt text"
              value={imageAltInput}
              onChange={(e) => setImageAltInput(e.target.value)}
              className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white font-semibold cursor-pointer">
              Insert Image
            </button>
            <button
              type="button"
              onClick={() => {
                setImagePromptOpen(false);
                setImageError('');
              }}
              className="px-2 py-1 text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          {imageError && <p className="text-[11px] text-red-600 font-medium">{imageError}</p>}
        </form>
      )}

      {leadFormPromptOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="insert-lead-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
        >
          <form
            onSubmit={handleInsertLeadForm}
            className="bg-white w-full max-w-[540px] rounded-2xl shadow-2xl border border-gray-100 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h3
                id="insert-lead-modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900"
              >
                Insert Lead Capture Form
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setEditingLeadCardEl(null);
                  setLeadFormPromptOpen(false);
                }}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Form Headline
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="Get Free Counseling"
                  value={leadFormTitle}
                  onChange={(e) => setLeadFormTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Subtext (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Fill the form and our team will call you back"
                  value={leadFormSubtitle}
                  onChange={(e) => setLeadFormSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Button Text
                </label>
                <input
                  type="text"
                  placeholder="Apply Now"
                  value={leadFormButtonText}
                  onChange={(e) => setLeadFormButtonText(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEditingLeadCardEl(null);
                  setLeadFormPromptOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#0066ff] hover:bg-[#0052cc] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {editingLeadCardEl ? 'Update Form' : 'Insert Form'}
              </button>
            </div>
          </form>
        </div>
      )}

      {helpOpen && (
        <div className="bg-slate-50 border-b border-gray-200 px-3.5 py-2.5 text-xs text-slate-700 flex items-center justify-between gap-3">
          <span>
            Shortcuts: <strong>Ctrl+B</strong> Bold · <strong>Ctrl+I</strong> Italic ·{' '}
            <strong>Ctrl+U</strong> Underline · <strong>Ctrl+Z</strong> Undo · Use{' '}
            <strong>FAQ Block</strong> or <strong>Lead Form</strong> buttons to embed interactive blocks.
          </span>
          <button
            type="button"
            onClick={() => setHelpOpen(false)}
            className="text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {(uploadingInlineImage || editorImageNotice) && (
        <div
          className={`border-b px-3.5 py-2 text-xs flex items-center justify-between gap-3 ${
            uploadingInlineImage
              ? 'bg-blue-50 border-blue-200 text-blue-800'
              : editorImageNotice?.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>
            {uploadingInlineImage ? 'Uploading image to Supabase Storage...' : editorImageNotice?.msg}
          </span>
          {!uploadingInlineImage && (
            <button
              type="button"
              onClick={() => setEditorImageNotice(null)}
              className="font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Editor Canvas */}
      {sourceMode ? (
        <textarea
          rows={24}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<h2>Section Heading</h2><p>Write clean HTML content...</p>"
          className={`w-full p-5 font-mono text-xs sm:text-sm text-slate-800 bg-slate-950/5 focus:outline-none ${
            fullscreen ? 'flex-1' : 'min-h-[600px]'
          }`}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Blog Content Editor"
          data-placeholder="Write your blog content here... Click anywhere to start typing."
          onMouseDown={() => {
            if (activeMenu) setActiveMenu(null);
            if (textColorMenuOpen) setTextColorMenuOpen(false);
            if (highlightMenuOpen) setHighlightMenuOpen(false);
          }}
          onClick={(e) => {
            const target = e.target as HTMLElement | null;
            const leadCard = target?.closest('[data-cms-block="lead-form"]') as HTMLElement | null;
            if (leadCard) {
              const actionBtn = target?.closest('[data-lead-action]') as HTMLElement | null;
              const action = actionBtn?.getAttribute('data-lead-action');
              if (action === 'delete') {
                leadCard.remove();
                ensureEditableParagraph(false);
                emitChange();
                return;
              }
              openLeadFormModal(leadCard);
              return;
            }
            const sel = window.getSelection();
            // Never reset or collapse an active text selection (e.g. after mouse drag across blocks or onto padding)
            if (sel && !sel.isCollapsed) {
              captureEditorSelection();
              return;
            }
            const el = editorRef.current;
            if (target === el && el) {
              const lastEl = el.lastElementChild as HTMLElement | null;
              const needsCaretFix =
                !el.firstChild ||
                lastEl?.getAttribute('contenteditable') === 'false' ||
                !sel ||
                sel.rangeCount === 0 ||
                !el.contains(sel.anchorNode) ||
                sel.anchorNode === el;
              if (needsCaretFix) {
                ensureEditableParagraph(true);
              } else {
                captureEditorSelection();
              }
            } else {
              captureEditorSelection();
            }
          }}
          onFocus={() => {
            if (editorRef.current && !editorRef.current.firstChild) {
              ensureEditableParagraph(true);
            }
          }}
          onInput={() => {
            captureEditorSelection();
            emitRawInput();
          }}
          onMouseUp={captureEditorSelection}
          onKeyUp={captureEditorSelection}
          onBlur={emitChange}
          onPaste={handlePaste}
          onDragOver={(e) => {
            if (e.dataTransfer?.types?.includes('Files')) {
              e.preventDefault();
            }
          }}
          onDrop={handleDrop}
          onKeyDown={handleKeyDown}
          onDoubleClick={(e) => {
            const target = (e.target as HTMLElement)?.closest(
              '[data-cms-block="lead-form"]'
            ) as HTMLElement | null;
            if (target) {
              openLeadFormModal(target);
            }
          }}
          className={`cms-editor-surface select-text ${
            fullscreen ? 'flex-1 overflow-y-auto' : 'min-h-[600px]'
          } p-5 text-sm sm:text-base text-slate-800 leading-relaxed focus:outline-none [&_p]:my-2 [&_p]:min-h-[1.5em] [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#13294b] [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#13294b] [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-[#13294b] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_blockquote]:border [&_blockquote]:border-slate-200 [&_blockquote]:bg-slate-50 [&_blockquote]:p-3 [&_blockquote]:rounded-lg [&_blockquote]:my-2 [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-gray-300 [&_th]:bg-slate-100 [&_th]:px-3 [&_th]:py-1.5 [&_td]:border [&_td]:border-gray-300 [&_td]:px-3 [&_td]:py-1.5 [&_a]:text-[#1a315b] [&_a]:underline [&_img]:max-h-64 [&_img]:rounded-lg [&_img]:my-2 [&_.cms-cta-marker]:my-3 [&_.cms-cta-marker]:p-3 [&_.cms-cta-marker]:rounded-lg [&_.cms-cta-marker]:bg-amber-50 [&_.cms-cta-marker]:border [&_.cms-cta-marker]:border-amber-300 [&_.cms-cta-marker]:text-xs [&_.cms-cta-marker]:text-[#13294b]`}
        />
      )}

      {/* Bottom Footer Status Bar matching Screenshot 4 */}
      <div className="bg-white border-t border-gray-200 rounded-b-xl px-4 py-2 flex items-center justify-between text-xs text-slate-500">
        <button
          type="button"
          onClick={() => setHelpOpen((v) => !v)}
          className="hover:text-slate-700 cursor-pointer"
        >
          Press Alt+0 for help
        </button>
        <span className="tabular-nums font-medium">{wordCount} words</span>
      </div>
    </div>
  );
};

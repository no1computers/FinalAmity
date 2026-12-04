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
    /<(p|h[1-6]|ul|ol|li|strong|b|em|i|u|s|strike|br|blockquote|div|span|a|table|img|hr|meta|html|body)\b[^>]*>/i.test(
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
            const colorMatch = attr.value.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,6}|rgb\([^)]+\)|[a-z]+)/i);
            const bgMatch = attr.value.match(/background-color\s*:\s*(#[0-9a-f]{3,6}|rgb\([^)]+\)|[a-z]+)/i);
            const styles: string[] = [];
            if (alignMatch) styles.push(`text-align: ${alignMatch[1].toLowerCase()}`);
            if (colorMatch) styles.push(`color: ${colorMatch[1]}`);
            if (bgMatch) styles.push(`background-color: ${bgMatch[1]}`);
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
  defaultCourse = '',
  onInsertFaqClick,
  onTogglePreview,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [blockType, setBlockType] = useState<'p' | 'h2' | 'h3' | 'h4'>('p');
  const [helpOpen, setHelpOpen] = useState(false);

  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('https://');
  const [linkTextInput, setLinkTextInput] = useState('');

  const [imagePromptOpen, setImagePromptOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageAltInput, setImageAltInput] = useState('');

  const [leadFormPromptOpen, setLeadFormPromptOpen] = useState(false);
  const [leadFormTitle, setLeadFormTitle] = useState('');
  const [leadFormSubtitle, setLeadFormSubtitle] = useState('');
  const [leadFormButtonText, setLeadFormButtonText] = useState('');
  const [editingLeadCardEl, setEditingLeadCardEl] = useState<HTMLElement | null>(null);

  const lastExternalValue = useRef<string>('');
  const savedRangeRef = useRef<Range | null>(null);
  const wordCount = useMemo(() => countPlainWords(value), [value]);

  const captureEditorSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const ensureEditableParagraph = (placeCaretAtEnd = false) => {
    const el = editorRef.current;
    if (!el) return;

    // Ensure at least one writable <p><br></p> exists when empty
    if (!el.firstChild) {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      el.appendChild(p);
    }

    // If first child is a non-editable CMS block, keep an editable paragraph before it too
    const firstEl = el.firstElementChild as HTMLElement | null;
    if (firstEl && firstEl.getAttribute('contenteditable') === 'false') {
      const pBefore = document.createElement('p');
      pBefore.innerHTML = '<br>';
      el.insertBefore(pBefore, firstEl);
    }

    // If last child is a non-editable CMS block or collapsed empty <p>, ensure trailing <p><br></p>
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
      el.focus();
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
    if (!sourceMode && editorRef.current && value !== lastExternalValue.current) {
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

  const runExec = (cmd: string, arg?: string) => {
    setActiveMenu(null);
    if (sourceMode) return;
    const container = editorRef.current;
    if (!container) return;
    if (!container.firstChild) {
      ensureEditableParagraph(true);
    } else {
      container.focus({ preventScroll: true });
      const sel = window.getSelection();
      if (
        savedRangeRef.current &&
        container.contains(savedRangeRef.current.commonAncestorContainer) &&
        (!sel || sel.rangeCount === 0 || !container.contains(sel.anchorNode))
      ) {
        sel?.removeAllRanges();
        sel?.addRange(savedRangeRef.current);
      }
    }
    document.execCommand(cmd, false, arg);
    captureEditorSelection();
    emitChange();
  };

  const insertHtmlAtCursor = (snippet: string) => {
    setActiveMenu(null);
    if (sourceMode) {
      onChange(`${value}\n${snippet}`);
      return;
    }
    const container = editorRef.current;
    if (!container) return;
    container.focus();
    const sel = window.getSelection();
    const range =
      savedRangeRef.current && container.contains(savedRangeRef.current.commonAncestorContainer)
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

  const handleInsertTable = () => {
    const tableHtml = `<table><thead><tr><th>Parameter</th><th>Details</th><th>Eligibility / Highlight</th></tr></thead><tbody><tr><td>Duration</td><td>2 Years (4 Semesters)</td><td>UGC-Entitled</td></tr><tr><td>Learning Mode</td><td>100% Online Live + Recorded</td><td>Zero-Cost EMI Available</td></tr></tbody></table><p><br></p>`;
    insertHtmlAtCursor(tableHtml);
  };

  const handleInsertLeadForm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
        : (editorRef.current?.querySelector('[data-cms-block="lead-form"]') as HTMLElement | null);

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
      insertHtmlAtCursor(html);
      ensureEditableParagraph(true);
    }
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = linkUrlInput.trim();
    if (!(/^https?:\/\//i.test(cleanUrl) || (cleanUrl.startsWith('/') && !cleanUrl.startsWith('//')))) {
      return;
    }
    const text = escapeHtmlSafe(linkTextInput.trim() || cleanUrl);
    insertHtmlAtCursor(`<a href="${escapeHtmlSafe(cleanUrl)}">${text}</a>`);
    setLinkPromptOpen(false);
    setLinkUrlInput('https://');
    setLinkTextInput('');
  };

  const handleInsertImageUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSrc = imageUrlInput.trim();
    if (!(/^https?:\/\//i.test(cleanSrc) || (cleanSrc.startsWith('/') && !cleanSrc.startsWith('//')))) {
      return;
    }
    const alt = escapeHtmlSafe(imageAltInput.trim() || UNIVERSITY_BRAND.universityName);
    insertHtmlAtCursor(`<img src="${escapeHtmlSafe(cleanSrc)}" alt="${alt}" title="${alt}" /><p><br></p>`);
    setImagePromptOpen(false);
    setImageUrlInput('');
    setImageAltInput('');
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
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
      { label: 'Clear All Content', action: () => onChange('') },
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
      { label: 'Insert Link', action: () => setLinkPromptOpen(true) },
      { label: 'Insert Image', action: () => setImagePromptOpen(true) },
      { label: 'Insert Table', action: handleInsertTable },
      {
        label: 'Insert Apply Now Lead Form',
        action: () => {
          captureEditorSelection();
          setEditingLeadCardEl(null);
          setLeadFormTitle('');
          setLeadFormSubtitle('');
          setLeadFormButtonText('');
          setLeadFormPromptOpen(true);
        },
      },
      { label: 'Insert Horizontal Line', action: () => insertHtmlAtCursor('<hr /><p><br></p>') },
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
      className={`border border-gray-200 rounded-xl bg-white shadow-2xs ${
        fullscreen ? 'fixed inset-4 z-50 flex flex-col shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* Row 1: Classic Menu Strip matching Screenshots 2 & 3 */}
      <div className="bg-white border-b border-gray-100 rounded-t-xl px-3 py-1.5 flex items-center justify-between gap-2 relative select-none">
        <div className="flex flex-wrap items-center gap-0.5 text-xs text-slate-700 font-medium">
          {Object.keys(menuDefs).map((menuName) => (
            <div key={menuName} className="relative">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setActiveMenu((prev) => (prev === menuName ? null : menuName))}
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

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('foreColor', '#dc2626')}
          className={`${iconBtnClass} gap-0.5`}
          title="Highlight Text Color"
        >
          <Baseline className="w-4 h-4" />
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('hiliteColor', '#fef08a')}
          className={`${iconBtnClass} gap-0.5`}
          title="Background Highlight"
        >
          <Highlighter className="w-4 h-4" />
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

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
          className={`${iconBtnClass} gap-0.5`}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExec('insertOrderedList')}
          className={`${iconBtnClass} gap-0.5`}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
          <ChevronDown className="w-3 h-3 text-slate-400" />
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
            captureEditorSelection();
            setLinkPromptOpen((v) => !v);
            setImagePromptOpen(false);
            setLeadFormPromptOpen(false);
          }}
          className={iconBtnClass}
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
          onClick={() => {
            captureEditorSelection();
            if (onOpenMediaPicker) {
              onOpenMediaPicker((url, alt, title) => {
                insertHtmlAtCursor(
                  `<img src="${url.replace(/"/g, '')}" alt="${(alt || UNIVERSITY_BRAND.universityName).replace(/"/g, '')}" title="${(title || '').replace(/"/g, '')}" /><p><br></p>`
                );
              });
            } else {
              setImagePromptOpen((v) => !v);
              setLinkPromptOpen(false);
              setLeadFormPromptOpen(false);
            }
          }}
          className={iconBtnClass}
          title="Insert Image"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleInsertTable}
          className={`${iconBtnClass} gap-0.5`}
          title="Insert Table"
        >
          <TableIcon className="w-4 h-4" />
          <ChevronDown className="w-3 h-3 text-slate-400" />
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
              insertHtmlAtCursor(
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
          onClick={() => {
            captureEditorSelection();
            setEditingLeadCardEl(null);
            setLeadFormTitle('');
            setLeadFormSubtitle('');
            setLeadFormButtonText('');
            setLeadFormPromptOpen(true);
            setLinkPromptOpen(false);
            setImagePromptOpen(false);
          }}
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
          className="bg-slate-50 border-b border-gray-200 px-3 py-2.5 flex flex-wrap items-center gap-2 text-xs"
        >
          <input
            type="text"
            placeholder="Anchor text"
            value={linkTextInput}
            onChange={(e) => setLinkTextInput(e.target.value)}
            className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            placeholder="https://... or /blogs/..."
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            className="border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs flex-1 min-w-[180px]"
          />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white font-semibold cursor-pointer">
            Insert Link
          </button>
          <button
            type="button"
            onClick={() => setLinkPromptOpen(false)}
            className="px-2 py-1 text-slate-600 cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {imagePromptOpen && (
        <form
          onSubmit={handleInsertImageUrl}
          className="bg-slate-50 border-b border-gray-200 px-3 py-2.5 flex flex-wrap items-center gap-2 text-xs"
        >
          <input
            type="text"
            placeholder="Image URL (https:// or /blog-images/...)"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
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
            onClick={() => setImagePromptOpen(false)}
            className="px-2 py-1 text-slate-600 cursor-pointer"
          >
            Cancel
          </button>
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
          }}
          onClick={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest('[data-cms-block="lead-form"]')) {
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
          onKeyDown={handleKeyDown}
          onDoubleClick={(e) => {
            const target = (e.target as HTMLElement)?.closest(
              '[data-cms-block="lead-form"]'
            ) as HTMLElement | null;
            if (target) {
              setEditingLeadCardEl(target);
              setLeadFormTitle(target.getAttribute('data-form-title') || '');
              setLeadFormSubtitle(target.getAttribute('data-form-subtitle') || '');
              setLeadFormButtonText(target.getAttribute('data-button-text') || '');
              setLeadFormPromptOpen(true);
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

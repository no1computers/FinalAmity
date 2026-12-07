import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Upload,
  Search,
  Copy,
  Check,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Link2,
  ImageOff,
} from 'lucide-react';
import { MediaAsset } from '../../data/blogData';
import { safeParseJsonResponse, uploadCmsImageFile } from '../../utils/imageUpload';
import { useAdminAuth } from './AdminAuthContext';

interface AdminMediaPageProps {
  pickerMode?: boolean;
  onSelectAsset?: (asset: MediaAsset) => void;
}

function normalizeImageUrlInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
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

export const AdminMediaPage: React.FC<AdminMediaPageProps> = ({
  pickerMode = false,
  onSelectAsset,
}) => {
  const { authFetch } = useAdminAuth();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingMetaId, setEditingMetaId] = useState<string | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaAlt, setMetaAlt] = useState('');
  const [pasteUrl, setPasteUrl] = useState('');
  const [pasteAlt, setPasteAlt] = useState('');
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/media');
      const data = await safeParseJsonResponse<{ ok?: boolean; items?: MediaAsset[]; error?: string }>(res);
      if (res.ok && data?.ok && Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not load Media Library.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while loading Media Library.' });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const uploadFile = async (file: File) => {
    setFeedback(null);
    setUploading(true);
    try {
      const result = await uploadCmsImageFile(authFetch, file);
      if (!result.ok || !result.url) {
        setFeedback({ type: 'err', msg: result.error || 'Image upload failed.' });
        return;
      }

      if (pickerMode && onSelectAsset) {
        const asset: MediaAsset = result.asset || {
          id: `media-${Date.now()}`,
          website_id: 'amity',
          url: result.url,
          storage_path: '',
          mime_type: file.type || 'image/jpeg',
          size_bytes: file.size || 0,
          title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') || 'Blog Image',
          alt_text: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') || 'Blog Image',
          created_at: new Date().toISOString(),
        };
        onSelectAsset(asset);
        return;
      }

      setFeedback({ type: 'ok', msg: 'Image uploaded to Supabase Storage.' });
      await loadMedia();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSaveMeta = async (item: MediaAsset) => {
    try {
      const res = await authFetch(`/api/admin/media/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: metaTitle.trim(), alt_text: metaAlt.trim() }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (res.ok && data?.ok !== false) {
        setEditingMetaId(null);
        setFeedback({ type: 'ok', msg: 'Image metadata updated.' });
        await loadMedia();
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not update image metadata.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error updating image metadata.' });
    }
  };

  const handleDelete = async (item: MediaAsset) => {
    try {
      const res = await authFetch(`/api/admin/media/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (res.ok && data?.ok !== false) {
        setFeedback({ type: 'ok', msg: 'Image removed from storage.' });
        await loadMedia();
      } else {
        setFeedback({ type: 'err', msg: data?.error || 'Could not delete image.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error deleting image.' });
    }
  };

  const handleInsertByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSelectAsset) return;
    const normalized = normalizeImageUrlInput(pasteUrl);
    if (!normalized) {
      setFeedback({
        type: 'err',
        msg: 'Please enter a valid image URL starting with https:// or /.',
      });
      return;
    }
    const cleanAlt = pasteAlt.trim() || 'Amity University Online';
    onSelectAsset({
      id: `url-${Date.now()}`,
      website_id: 'amity',
      url: normalized,
      storage_path: '',
      mime_type: 'image/jpeg',
      size_bytes: 0,
      title: cleanAlt,
      alt_text: cleanAlt,
      created_at: new Date().toISOString(),
    });
  };

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return `${item.title} ${item.alt_text} ${item.url}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      {/* Drag & Drop Upload Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) uploadFile(file);
        }}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          dragOver
            ? 'border-[#13294b] bg-[#13294b]/5'
            : 'border-gray-300 bg-white'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file);
          }}
          className="hidden"
        />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#13294b]">
            {pickerMode
              ? 'Upload an image to insert directly into your blog'
              : 'Drag and drop images here, or browse to upload to Supabase Storage'}
          </p>
          <p className="text-xs text-slate-500">
            Recommended featured size: 1200 x 628 px · Large photos auto-optimized under 5 MB · JPG, PNG, WEBP, GIF
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="mt-1 px-4 py-2 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading & Optimizing...' : 'Select Image to Upload'}</span>
          </button>
        </div>
      </div>

      {pickerMode && onSelectAsset && (
        <form
          onSubmit={handleInsertByUrl}
          className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-2.5"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#13294b] shrink-0">
            <Link2 className="w-4 h-4" />
            <span>Or Paste Image URL:</span>
          </div>
          <input
            type="text"
            value={pasteUrl}
            onChange={(e) => setPasteUrl(e.target.value)}
            placeholder="https://... or /blog-images/..."
            className="flex-1 min-w-[200px] border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#13294b]"
          />
          <input
            type="text"
            value={pasteAlt}
            onChange={(e) => setPasteAlt(e.target.value)}
            placeholder="Alt text (optional)"
            className="w-40 border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#13294b]"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold cursor-pointer"
          >
            Insert URL
          </button>
        </form>
      )}

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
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

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search images by title or alt text..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 bg-white rounded-lg text-sm focus:outline-none focus:border-[#13294b]"
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums">{filtered.length} assets</span>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading Media Library...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No images stored in this Media Library yet. Upload your first image above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div className="h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
                {brokenIds[item.id] ? (
                  <div className="flex flex-col items-center gap-1 text-slate-400 text-xs">
                    <ImageOff className="w-6 h-6" />
                    <span>Preview unavailable</span>
                  </div>
                ) : (
                  <img
                    src={item.url}
                    alt={item.alt_text || item.title || 'Media asset'}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-3.5 space-y-2">
                {editingMetaId === item.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="Image Title"
                      className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={metaAlt}
                      onChange={(e) => setMetaAlt(e.target.value)}
                      placeholder="Image Alt Text (SEO)"
                      className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveMeta(item)}
                        className="px-3 py-1 rounded bg-[#13294b] text-white text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMetaId(null)}
                        className="px-2 py-1 text-xs text-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.title || 'Untitled Image'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      Alt: {item.alt_text || 'Not set'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                      {pickerMode && onSelectAsset ? (
                        <button
                          type="button"
                          onClick={() => onSelectAsset(item)}
                          className="w-full py-1.5 rounded-md bg-[#13294b] text-white text-xs font-semibold cursor-pointer"
                        >
                          Select This Image
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMetaId(item.id);
                              setMetaTitle(item.title || '');
                              setMetaAlt(item.alt_text || '');
                            }}
                            className="text-xs font-semibold text-[#13294b] hover:underline cursor-pointer"
                          >
                            Edit Metadata
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(item.url).then(() => {
                                  setCopiedId(item.id);
                                  setTimeout(() => setCopiedId(null), 1800);
                                });
                              }}
                              className="p-1.5 rounded border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                              title="Copy image URL"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

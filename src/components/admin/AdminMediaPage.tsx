import React, { useEffect, useState, useRef } from 'react';
import { Upload, Search, Copy, Check, Trash2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { MediaAsset } from '../../data/blogData';
import { useAdminAuth } from './AdminAuthContext';

interface AdminMediaPageProps {
  pickerMode?: boolean;
  onSelectAsset?: (asset: MediaAsset) => void;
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
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/media');
      const data = (await res.json()) as { ok?: boolean; items?: MediaAsset[] };
      if (data.ok && Array.isArray(data.items)) setItems(data.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const uploadFile = async (file: File) => {
    setFeedback(null);
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      setFeedback({ type: 'err', msg: 'Only JPG, PNG, WEBP, and GIF images are supported.' });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ type: 'err', msg: 'File size limit is 4 MB.' });
      return;
    }

    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Read error'));
        reader.readAsDataURL(file);
      });

      const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const res = await authFetch('/api/blog-admin/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataBase64: base64,
          title: baseTitle,
          altText: baseTitle,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; asset?: MediaAsset };
      if (!res.ok || !data.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Upload failed.' });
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
    const res = await authFetch(`/api/admin/media/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: metaTitle.trim(), alt_text: metaAlt.trim() }),
    });
    if (res.ok) {
      setEditingMetaId(null);
      setFeedback({ type: 'ok', msg: 'Image metadata updated.' });
      loadMedia();
    }
  };

  const handleDelete = async (item: MediaAsset) => {
    const res = await authFetch(`/api/admin/media/${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setFeedback({ type: 'ok', msg: 'Image removed from storage.' });
      loadMedia();
    } else {
      setFeedback({ type: 'err', msg: 'Could not delete image.' });
    }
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
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file);
          }}
          className="hidden"
        />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#13294b]">
            Drag and drop images here, or browse to upload to Supabase Storage
          </p>
          <p className="text-xs text-slate-500">
            Recommended featured size: 1200 x 628 px · Max file size: 4 MB · JPG, PNG, WEBP, GIF
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="mt-1 px-4 py-2 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading...' : 'Select Image to Upload'}</span>
          </button>
        </div>
      </div>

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
              <div className="h-44 bg-slate-100 overflow-hidden">
                <img
                  src={item.url}
                  alt={item.alt_text || item.title || 'Media asset'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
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

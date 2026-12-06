import { MediaAsset } from '../data/blogData';

const SUPPORTED_EXT_RE = /\.(jpe?g|png|webp|gif|avif|bmp|svg|jfif)$/i;
const DIRECT_PASSTHROUGH_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_SERVER_BYTES = 4.6 * 1024 * 1024; // Keep safely under 5 MB bucket limit
const MAX_INPUT_BYTES = 20 * 1024 * 1024; // Accept up to 20 MB phone photos and optimize client-side

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function optimizeImageViaCanvas(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode this image format in the browser.'));
      el.src = objectUrl;
    });

    const maxDim = 2200;
    let width = img.naturalWidth || img.width || 1200;
    let height = img.naturalHeight || img.height || 628;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser canvas is unavailable for image processing.');
    ctx.drawImage(img, 0, 0, width, height);

    const tryFormats: Array<{ mime: string; quality: number }> = [
      { mime: 'image/webp', quality: 0.9 },
      { mime: 'image/webp', quality: 0.78 },
      { mime: 'image/jpeg', quality: 0.88 },
      { mime: 'image/jpeg', quality: 0.72 },
    ];

    for (const fmt of tryFormats) {
      const dataUrl = canvas.toDataURL(fmt.mime, fmt.quality);
      if (dataUrl.startsWith(`data:${fmt.mime}`) && dataUrl.length * 0.75 <= MAX_SERVER_BYTES) {
        return dataUrl;
      }
    }

    return canvas.toDataURL('image/jpeg', 0.65);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareImageDataUrl(file: File): Promise<string> {
  const mimeLower = (file.type || '').toLowerCase();
  const normalizedMime = mimeLower === 'image/jpg' ? 'image/jpeg' : mimeLower;
  const isImageByMime = normalizedMime.startsWith('image/');
  const isImageByExt = SUPPORTED_EXT_RE.test(file.name || '');

  if (!isImageByMime && !isImageByExt) {
    throw new Error('Please choose a valid image file (JPG, PNG, WEBP, or GIF).');
  }
  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image file is too large (max 20 MB).');
  }

  if (DIRECT_PASSTHROUGH_MIMES.has(normalizedMime) && file.size <= MAX_SERVER_BYTES) {
    return readFileAsDataUrl(file);
  }

  // Fallback for GIFs <= 5 MB without optimization so animations remain intact
  if (normalizedMime === 'image/gif' && file.size <= 5 * 1024 * 1024) {
    return readFileAsDataUrl(file);
  }

  // Convert alternate formats (AVIF, BMP, SVG, empty MIME) or compress > 4.6 MB photos via canvas
  try {
    return await optimizeImageViaCanvas(file);
  } catch (err) {
    if (file.size <= 5 * 1024 * 1024 && (DIRECT_PASSTHROUGH_MIMES.has(normalizedMime) || isImageByExt)) {
      return readFileAsDataUrl(file);
    }
    throw err;
  }
}

export async function safeParseJsonResponse<T = Record<string, unknown>>(
  res: Response
): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function uploadCmsImageFile(
  authFetch: (url: string, options?: RequestInit) => Promise<Response>,
  file: File,
  meta?: { title?: string; altText?: string }
): Promise<{ ok: boolean; url?: string; asset?: MediaAsset; fallbackStorage?: string; error?: string }> {
  try {
    const dataBase64 = await prepareImageDataUrl(file);
    const defaultTitle = (file.name || 'Blog Image').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

    const res = await authFetch('/api/blog-admin/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dataBase64,
        title: meta?.title?.trim() || defaultTitle || 'Blog Image',
        altText: meta?.altText?.trim() || defaultTitle || 'Blog Image',
      }),
    });

    const data = await safeParseJsonResponse<{
      ok?: boolean;
      url?: string;
      asset?: MediaAsset;
      fallbackStorage?: string;
      error?: string;
    }>(res);

    if (!res.ok || !data?.ok || !data.url) {
      if (res.status === 413) {
        return { ok: false, error: 'Image file is too large for upload. Please use an image under 5 MB.' };
      }
      if (res.status === 401) {
        return { ok: false, error: 'Admin session expired. Please sign in again.' };
      }
      return {
        ok: false,
        error: data?.error || `Image upload failed (HTTP ${res.status}).`,
      };
    }

    return { ok: true, url: data.url, asset: data.asset, fallbackStorage: data.fallbackStorage };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not upload image. Please try again.';
    return { ok: false, error: msg };
  }
}

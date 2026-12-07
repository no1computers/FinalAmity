import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

dotenv.config({
  path: path.resolve(__dirname, '.env'),
  override: !IS_PRODUCTION,
});

const WEBSITE_ID = sanitizeText(process.env.WEBSITE_ID || 'amity', 40).toLowerCase() || 'amity';
const WEBSITE_NAME = sanitizeText(process.env.WEBSITE_NAME || 'Amity', 80) || 'Amity';
const UNIVERSITY_NAME =
  sanitizeText(process.env.UNIVERSITY_NAME || 'Amity University Online', 100) ||
  'Amity University Online';
const BLOG_STORAGE_BUCKET = 'blog-images';
const CMS_META_BUCKET = 'cms-meta';
const CMS_META_OBJECT = `${WEBSITE_ID}/cms-data.json`;
const LOCAL_BLOG_UPLOADS_DIR = path.resolve(__dirname, 'public', 'blog-images', 'uploads');
const CMS_RUNTIME_CACHE_FILE = path.resolve(__dirname, '.cms-runtime-cache.json');
const PUBLISHED_FALLBACK_FILE = path.resolve(__dirname, 'server-data', 'amity-published-fallback.json');

interface RateBucket {
  count: number;
  resetAt: number;
}

type LeadSourceType = 'website' | 'blog' | 'landing_page' | 'admission_page';
type WorkflowStatus = 'draft' | 'pending' | 'published' | 'scheduled';

interface LeadPayload {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  state: string;
  course: string;
  source: string;
  sourceType: LeadSourceType;
  sourcePage: string;
  sourceUrl: string;
  sourceBlogTitle: string;
  sourceBlogSlug: string;
  formName: string;
  consent: boolean;
}

interface BlogPostRow {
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
  status: 'draft' | 'published';
  created_by: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category_id?: string | null;
  author_id?: string | null;
  tags?: string[] | null;
  faqs?: Array<{ question: string; answer: string }> | null;
  featured_image_alt?: string | null;
  featured_image_title?: string | null;
  primary_keyword?: string | null;
  robots?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  scheduled_at?: string | null;
  cta_enabled?: boolean | null;
  cta_title?: string | null;
  cta_button_text?: string | null;
  cta_course?: string | null;
}

interface CmsCategory {
  id: string;
  website_id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
}

interface CmsAuthor {
  id: string;
  website_id: string;
  name: string;
  role: string;
  avatar_url: string;
  bio: string;
  created_at: string;
  updated_at: string;
}

interface CmsMediaMeta {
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

interface CmsFaqItem {
  question: string;
  answer: string;
}

interface PostExtras {
  category_id?: string | null;
  author_id?: string | null;
  tags?: string[];
  faqs?: CmsFaqItem[];
  featured_image_alt?: string;
  featured_image_title?: string;
  primary_keyword?: string;
  robots?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  workflowStatus?: WorkflowStatus;
  scheduled_at?: string | null;
  cta_enabled?: boolean;
  cta_title?: string;
  cta_button_text?: string;
  cta_course?: string;
  old_slugs?: string[];
}

interface CmsSettings {
  website_id: string;
  default_cta_enabled: boolean;
  default_cta_title: string;
  default_cta_subtitle: string;
  default_cta_button_text: string;
  default_cta_course: string;
  default_robots: 'index, follow' | 'noindex, nofollow';
  updated_at: string;
}

interface PendingAdminApproval {
  id: string;
  email: string;
  role: 'website_admin' | 'editor';
  website_id: string;
  encrypted_password: string;
  requested_by_email: string;
  token_hash: string;
  expires_at: string;
  created_at: string;
  email_sent: boolean;
}

interface CmsStoreData {
  categories: CmsCategory[];
  authors: CmsAuthor[];
  media: Record<string, CmsMediaMeta>;
  postExtras: Record<string, PostExtras>;
  slugRedirects: Record<string, string>;
  pendingAdminApprovals: PendingAdminApproval[];
  settings: CmsSettings;
}

interface EnrichedBlogPost extends Omit<BlogPostRow, 'status'> {
  status: WorkflowStatus;
  raw_status: 'draft' | 'published';
  category_id: string | null;
  category_name: string;
  category_slug: string;
  author_id: string | null;
  author_name: string;
  author_role: string;
  author_avatar: string;
  author_bio: string;
  tags: string[];
  faqs: CmsFaqItem[];
  featured_image_alt: string;
  featured_image_title: string;
  primary_keyword: string;
  robots: string;
  og_title: string;
  og_description: string;
  og_image: string;
  scheduled_at: string | null;
  cta_enabled: boolean;
  cta_title: string;
  cta_button_text: string;
  cta_course: string;
  old_slugs: string[];
}

interface RawSupabaseLeadRow {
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
  student_name?: string | null;
  mobile?: string | null;
  university_name?: string | null;
  university_slug?: string | null;
  source_type?: string | null;
  source_page?: string | null;
  source_url?: string | null;
  source_blog_title?: string | null;
  source_blog_slug?: string | null;
  form_name?: string | null;
}

interface AuthenticatedAdmin {
  id: string;
  email: string;
  role: string;
  accessToken: string;
}

interface AuthedRequest extends Request {
  blogAdmin?: AuthenticatedAdmin;
}

const ALLOWED_SOURCES = new Set([
  'apply_modal',
  'whatsapp_modal',
  'faq_expert',
  'blog_cta',
  'blog_inline_form',
  'admission_page',
]);
const ALLOWED_SOURCE_TYPES = new Set<LeadSourceType>([
  'website',
  'blog',
  'landing_page',
  'admission_page',
]);
const ALLOWED_CRM_STATUSES = new Set(['pending', 'contacted', 'qualified', 'enrolled', 'closed']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const ephemeralApprovalSecret = crypto.randomBytes(32);
let cmsWriteQueue: Promise<void> = Promise.resolve();
let cachedLeadsColumns: { cols: Set<string>; fetchedAt: number } | null = null;
let cachedPostColumns: { cols: Set<string>; fetchedAt: number } | null = null;
let cmsStoreMemCache: { data: CmsStoreData; expiresAt: number } | null = null;
let publishedPostsMemCache: { data: EnrichedBlogPost[]; expiresAt: number } | null = null;
let lastScheduledCheckAt = 0;
let prodIndexHtmlCache: string | null = null;
let lastHealthDbProbe: {
  checkedAt: number;
  dbConnected: boolean;
  dbLatencyMs: number | null;
} | null = null;

function invalidatePublicReadCaches(opts?: { cmsStore?: boolean; posts?: boolean }): void {
  if (!opts || opts.cmsStore) {
    cmsStoreMemCache = null;
  }
  if (!opts || opts.posts) {
    publishedPostsMemCache = null;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<globalThis.Response> {
  if (init.signal) {
    return fetch(url, init);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function getPendingApprovalAesKey(): Buffer {
  const secretSource =
    process.env.ADMIN_APPROVAL_SECRET?.trim() ||
    process.env.SUPABASE_API_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    '';
  if (!secretSource) return ephemeralApprovalSecret;
  return crypto.createHash('sha256').update(`amity-admin-approval:${secretSource}`).digest();
}

function encryptPendingPassword(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getPendingApprovalAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}.${tag.toString('hex')}.${encrypted.toString('hex')}`;
}

function decryptPendingPassword(payload: string): string | null {
  try {
    const parts = payload.split('.');
    if (parts.length !== 3) return null;
    const [ivHex, tagHex, encHex] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getPendingApprovalAesKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}

function hashApprovalToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function timingSafeHexEquals(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function getSupabaseConfig() {
  const restUrlRaw =
    process.env.SUPABASE_API_URL?.trim() || process.env.SUPABASE_URL?.trim() || '';
  const secretKey =
    process.env.SUPABASE_API_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    '';
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim() || '';

  let baseOrigin = '';
  if (restUrlRaw && isSafeHttpsUrl(restUrlRaw)) {
    baseOrigin = new URL(restUrlRaw).origin;
  }

  return {
    baseOrigin,
    restUrl: baseOrigin ? `${baseOrigin}/rest/v1` : '',
    authUrl: baseOrigin ? `${baseOrigin}/auth/v1` : '',
    storageUrl: baseOrigin ? `${baseOrigin}/storage/v1` : '',
    secretKey,
    publishableKey,
  };
}

function buildSupabaseHeaders(apiKey: string, bearerJwt?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: apiKey,
  };
  if (bearerJwt) {
    headers.Authorization = `Bearer ${bearerJwt}`;
  } else if (apiKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

function hasTrueSecretKey(cfg: ReturnType<typeof getSupabaseConfig>): boolean {
  return Boolean(cfg.secretKey && !cfg.secretKey.startsWith('sb_publishable_'));
}

function buildAdminRestHeaders(
  cfg: ReturnType<typeof getSupabaseConfig>,
  admin: AuthenticatedAdmin
): Record<string, string> {
  if (hasTrueSecretKey(cfg)) {
    return buildSupabaseHeaders(cfg.secretKey);
  }
  const apiKey = cfg.publishableKey || cfg.secretKey;
  return buildSupabaseHeaders(apiKey, admin.accessToken);
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();
  const MAX_RATE_BUCKETS = 10_000;

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (buckets.size >= MAX_RATE_BUCKETS) {
      for (const [key, bucket] of buckets.entries()) {
        if (bucket.resetAt <= now) {
          buckets.delete(key);
        }
      }
      if (buckets.size >= MAX_RATE_BUCKETS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const existing = buckets.get(clientIp);

    if (!existing || existing.resetAt <= now) {
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        ok: false,
        error: 'Too many requests. Please wait a few minutes and try again.',
      });
    }

    existing.count += 1;
    return next();
  };
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isSafeRichUrlAttr(rawVal: string): boolean {
  const decoded = rawVal
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;|&newline;/gi, '')
    .replace(/[\u0000-\u0020]+/g, '')
    .trim();

  if (!decoded) return false;
  if (/^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/i.test(decoded)) {
    return true;
  }
  return false;
}

function sanitizeRichBlogHtml(value: unknown, maxLen = 80000): string {
  if (typeof value !== 'string') return '';
  const clean = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(
      /<\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|meta|link|base)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi,
      ''
    )
    .replace(
      /<\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|meta|link|base)\b[^>]*\/?>/gi,
      ''
    )
    .replace(/(?<=[\s/])(?:on[a-z0-9_-]+|srcdoc|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\b(href|src|xlink:href)\s*=\s*(?:(["'])([\s\S]*?)\2|([^\s>]+))/gi,
      (_m, attr: string, quote: string, quotedVal: string, unquotedVal: string) => {
        const val = quotedVal ?? unquotedVal ?? '';
        if (!isSafeRichUrlAttr(val)) {
          return `${attr}="#"`;
        }
        const q = quote || '"';
        return `${attr}=${q}${val}${q}`;
      }
    )
    .replace(/style\s*=\s*(['"])([\s\S]*?)\1/gi, (_m, q: string, cssBody: string) => {
      if (/(?:expression|url\s*\(|-moz-binding|@import|behavior\s*:)/i.test(cssBody)) {
        return '';
      }
      return `style=${q}${cssBody}${q}`;
    });

  return clean.trim().slice(0, maxLen);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousKeys(obj: Record<string, unknown>): boolean {
  return Object.keys(obj).some((k) => DANGEROUS_KEYS.has(k) || k.startsWith('$'));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtmlPlain(value: string | null | undefined): string {
  return (value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isSafeBlogImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !/[<>'"\s]/.test(trimmed)) {
    return true;
  }
  return isSafeHttpsUrl(trimmed);
}

function resolveOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const protoHeader = req.get('x-forwarded-proto');
  const proto = protoHeader ? protoHeader.split(',')[0].trim() : req.protocol || 'https';
  const host = req.get('x-forwarded-host')?.split(',')[0].trim() || req.get('host');
  return host ? `${proto}://${host}` : '';
}

function normalizeHostComparable(host: string): string {
  const clean = host.trim().toLowerCase().replace(/:(80|443)$/, '');
  if (!clean) return '';
  return clean.replace(/^www\./, '');
}

function checkSameOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.get('origin');
  if (!origin) return next();

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const originBase = normalizeHostComparable(originHost);

    const allowedHosts = new Set<string>();
    const reqHost = (
      req.get('x-forwarded-host')?.split(',')[0].trim() ||
      req.get('host') ||
      ''
    ).toLowerCase();
    if (reqHost) allowedHosts.add(reqHost);

    for (const candidateUrl of [process.env.APP_URL, process.env.RENDER_EXTERNAL_URL]) {
      const trimmed = candidateUrl?.trim();
      if (!trimmed) continue;
      try {
        allowedHosts.add(new URL(trimmed).host.toLowerCase());
      } catch {
        // Ignore malformed env URL
      }
    }

    for (const allowed of allowedHosts) {
      if (originHost === allowed || (originBase && originBase === normalizeHostComparable(allowed))) {
        return next();
      }
    }
  } catch {
    // Reject malformed Origin
  }

  return res.status(403).json({
    ok: false,
    error: 'Cross-origin request denied',
  });
}

function createDefaultCmsStore(): CmsStoreData {
  const now = new Date().toISOString();
  return {
    categories: [
      {
        id: 'cat-mba-management',
        website_id: WEBSITE_ID,
        name: 'MBA & Management',
        slug: 'mba-management',
        description: `Online MBA, BBA, and leadership degree guides from ${UNIVERSITY_NAME}.`,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'cat-tech-it',
        website_id: WEBSITE_ID,
        name: 'Technology & IT',
        slug: 'technology-it',
        description: `Career resources for Online BCA, MCA, and Data Science programs.`,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'cat-admissions-career',
        website_id: WEBSITE_ID,
        name: 'Admissions & Career',
        slug: 'admissions-career',
        description: `Admission schedules, Zero-Cost EMI options, and placement assistance insights.`,
        created_at: now,
        updated_at: now,
      },
    ],
    authors: [
      {
        id: 'author-editorial-desk',
        website_id: WEBSITE_ID,
        name: `${UNIVERSITY_NAME} Editorial`,
        role: 'Academic & Career Advisory Desk',
        avatar_url: '',
        bio: `Official academic guidance, curriculum insights, and career updates from ${UNIVERSITY_NAME}.`,
        created_at: now,
        updated_at: now,
      },
    ],
    media: {},
    postExtras: {},
    slugRedirects: {},
    pendingAdminApprovals: [],
    settings: {
      website_id: WEBSITE_ID,
      default_cta_enabled: true,
      default_cta_title: `Ready to Advance Your Career with ${UNIVERSITY_NAME}?`,
      default_cta_subtitle:
        'Speak with an official admission counsellor for fees, Zero-Cost EMI, and eligibility details.',
      default_cta_button_text: 'Apply Now',
      default_cta_course: '',
      default_robots: 'index, follow',
      updated_at: now,
    },
  };
}

interface CmsRuntimeCache {
  cmsStore?: Partial<CmsStoreData>;
  publishedPostsMirror?: Record<string, EnrichedBlogPost>;
  mirrorInitialized?: boolean;
  updatedAt?: string;
}

interface PublishedFallbackSnapshot {
  posts?: BlogPostRow[];
  postExtras?: Record<string, PostExtras>;
  categories?: CmsCategory[];
  authors?: CmsAuthor[];
  settings?: Partial<CmsSettings> | null;
}

function readPublishedFallbackSnapshot(): PublishedFallbackSnapshot | null {
  try {
    if (!fs.existsSync(PUBLISHED_FALLBACK_FILE)) return null;
    const parsed = JSON.parse(
      fs.readFileSync(PUBLISHED_FALLBACK_FILE, 'utf8')
    ) as PublishedFallbackSnapshot;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeCmsStore(parsed: Partial<CmsStoreData> | undefined): CmsStoreData {
  const defaults = createDefaultCmsStore();
  if (!parsed) return defaults;
  return {
    categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
    authors: Array.isArray(parsed.authors) ? parsed.authors : defaults.authors,
    media: parsed.media && typeof parsed.media === 'object' ? parsed.media : {},
    postExtras:
      parsed.postExtras && typeof parsed.postExtras === 'object' ? parsed.postExtras : {},
    slugRedirects:
      parsed.slugRedirects && typeof parsed.slugRedirects === 'object'
        ? parsed.slugRedirects
        : {},
    pendingAdminApprovals: Array.isArray(parsed.pendingAdminApprovals)
      ? parsed.pendingAdminApprovals.filter(
          (item) => item && Date.parse(item.expires_at) > Date.now()
        )
      : [],
    settings: parsed.settings
      ? { ...defaults.settings, ...parsed.settings, website_id: WEBSITE_ID }
      : defaults.settings,
  };
}

function readRuntimeCache(): CmsRuntimeCache {
  try {
    if (!fs.existsSync(CMS_RUNTIME_CACHE_FILE)) return {};
    const raw = fs.readFileSync(CMS_RUNTIME_CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as CmsRuntimeCache;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeRuntimeCache(updater: (prev: CmsRuntimeCache) => CmsRuntimeCache): void {
  try {
    const prev = readRuntimeCache();
    const next = updater(prev);
    fs.writeFileSync(
      CMS_RUNTIME_CACHE_FILE,
      JSON.stringify({ ...next, updatedAt: new Date().toISOString() }),
      'utf8'
    );
  } catch {
    // Non-fatal if filesystem is read-only
  }
}

function syncPublishedPostsMirror(
  posts: EnrichedBlogPost[],
  opts?: { replaceAll?: boolean; removeIds?: string[] }
): void {
  writeRuntimeCache((prev) => {
    const mirror: Record<string, EnrichedBlogPost> = opts?.replaceAll
      ? {}
      : { ...(prev.publishedPostsMirror || {}) };

    if (opts?.removeIds) {
      for (const id of opts.removeIds) {
        delete mirror[id];
      }
    }

    for (const post of posts) {
      if (!post?.id || (post.website_id && post.website_id !== WEBSITE_ID)) continue;
      if (post.status === 'published') {
        mirror[post.id] = post;
      } else {
        delete mirror[post.id];
      }
    }

    return {
      ...prev,
      publishedPostsMirror: mirror,
      mirrorInitialized: true,
    };
  });
  invalidatePublicReadCaches({ posts: true });
}

async function ensureCmsMetaBucket(): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg.storageUrl || !hasTrueSecretKey(cfg)) return;
  const check = await fetchWithTimeout(`${cfg.storageUrl}/bucket/${CMS_META_BUCKET}`, {
    headers: {
      apikey: cfg.secretKey,
      Authorization: `Bearer ${cfg.secretKey}`,
    },
  });
  if (!check.ok) {
    await fetchWithTimeout(`${cfg.storageUrl}/bucket`, {
      method: 'POST',
      headers: {
        apikey: cfg.secretKey,
        Authorization: `Bearer ${cfg.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: CMS_META_BUCKET,
        name: CMS_META_BUCKET,
        public: false,
        file_size_limit: 2097152,
        allowed_mime_types: ['application/json'],
      }),
    });
  }
}

async function readCmsStore(): Promise<CmsStoreData> {
  if (cmsStoreMemCache && cmsStoreMemCache.expiresAt > Date.now()) {
    return cmsStoreMemCache.data;
  }

  const cfg = getSupabaseConfig();
  const cached = readRuntimeCache().cmsStore;

  if (!cfg.storageUrl || !hasTrueSecretKey(cfg)) {
    if (cached) {
      const normalized = normalizeCmsStore(cached);
      cmsStoreMemCache = { data: normalized, expiresAt: Date.now() + 30_000 };
      return normalized;
    }
    const defaults = createDefaultCmsStore();
    const snapshot = readPublishedFallbackSnapshot();
    const seeded = snapshot
      ? normalizeCmsStore({
          ...defaults,
          categories:
            Array.isArray(snapshot.categories) && snapshot.categories.length > 0
              ? snapshot.categories
              : defaults.categories,
          authors:
            Array.isArray(snapshot.authors) && snapshot.authors.length > 0
              ? snapshot.authors
              : defaults.authors,
          postExtras: snapshot.postExtras || {},
          settings: snapshot.settings
            ? { ...defaults.settings, ...snapshot.settings, website_id: WEBSITE_ID }
            : defaults.settings,
        })
      : defaults;
    writeRuntimeCache((prev) => ({ ...prev, cmsStore: seeded }));
    cmsStoreMemCache = { data: seeded, expiresAt: Date.now() + 30_000 };
    return seeded;
  }

  try {
    const res = await fetchWithTimeout(
      `${cfg.storageUrl}/object/authenticated/${CMS_META_BUCKET}/${CMS_META_OBJECT}`,
      {
        headers: {
          apikey: cfg.secretKey,
          Authorization: `Bearer ${cfg.secretKey}`,
        },
      }
    );
    if (!res.ok) {
      if (cached && res.status !== 404) {
        const normalized = normalizeCmsStore(cached);
        cmsStoreMemCache = { data: normalized, expiresAt: Date.now() + 15_000 };
        return normalized;
      }
      const defaults = cached ? normalizeCmsStore(cached) : createDefaultCmsStore();
      await writeCmsStoreDirect(defaults);
      return defaults;
    }
    const parsed = (await res.json()) as Partial<CmsStoreData>;
    const normalized = normalizeCmsStore(parsed);
    writeRuntimeCache((prev) => ({ ...prev, cmsStore: normalized }));
    cmsStoreMemCache = { data: normalized, expiresAt: Date.now() + 30_000 };
    return normalized;
  } catch {
    const fallback = cached ? normalizeCmsStore(cached) : createDefaultCmsStore();
    cmsStoreMemCache = { data: fallback, expiresAt: Date.now() + 10_000 };
    return fallback;
  }
}

async function writeCmsStoreDirect(data: CmsStoreData): Promise<void> {
  cmsStoreMemCache = { data, expiresAt: Date.now() + 30_000 };
  invalidatePublicReadCaches({ posts: true });
  writeRuntimeCache((prev) => ({ ...prev, cmsStore: data }));
  const cfg = getSupabaseConfig();
  if (!cfg.storageUrl || !hasTrueSecretKey(cfg)) return;
  await ensureCmsMetaBucket();
  const res = await fetchWithTimeout(`${cfg.storageUrl}/object/${CMS_META_BUCKET}/${CMS_META_OBJECT}`, {
    method: 'POST',
    headers: {
      apikey: cfg.secretKey,
      Authorization: `Bearer ${cfg.secretKey}`,
      'Content-Type': 'application/json',
      'x-upsert': 'true',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    console.error(`Failed to persist cms-data.json (${res.status})`);
  }
}

async function mutateCmsStore<T>(fn: (store: CmsStoreData) => Promise<T> | T): Promise<T> {
  let result!: T;
  const run = async () => {
    const current = await readCmsStore();
    result = await fn(current);
    await writeCmsStoreDirect(current);
  };
  cmsWriteQueue = cmsWriteQueue.then(run, run);
  await cmsWriteQueue;
  return result;
}

async function getTableColumns(tableName: string): Promise<Set<string>> {
  const now = Date.now();
  if (tableName === 'leads' && cachedLeadsColumns && now - cachedLeadsColumns.fetchedAt < 300_000) {
    return cachedLeadsColumns.cols;
  }
  if (
    tableName === 'blog_posts' &&
    cachedPostColumns &&
    now - cachedPostColumns.fetchedAt < 300_000
  ) {
    return cachedPostColumns.cols;
  }

  const cfg = getSupabaseConfig();
  const apiKey = cfg.secretKey || cfg.publishableKey;
  if (!cfg.restUrl || !apiKey) return new Set();
  try {
    const res = await fetchWithTimeout(`${cfg.restUrl}/`, {
      headers: {
        apikey: apiKey,
        Accept: 'application/openapi+json',
      },
    }, 6000);
    if (!res.ok) return new Set();
    const spec = (await res.json()) as {
      definitions?: Record<string, { properties?: Record<string, unknown> }>;
    };
    const cols = new Set(Object.keys(spec.definitions?.[tableName]?.properties || {}));
    if (tableName === 'leads') cachedLeadsColumns = { cols, fetchedAt: now };
    if (tableName === 'blog_posts') cachedPostColumns = { cols, fetchedAt: now };
    return cols;
  } catch {
    return new Set();
  }
}

const ADMIN_REFRESH_COOKIE = 'amity_cms_rt';

function readCookieValue(req: Request, name: string): string {
  const raw = req.get('cookie') || '';
  if (!raw) return '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return '';
}

function setAdminRefreshCookie(req: Request, res: Response, refreshToken: string) {
  if (!refreshToken) return;
  const isHttps =
    req.secure ||
    req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase() === 'https';
  const parts = [
    `${ADMIN_REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}`,
    'Path=/api/blog-admin',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${30 * 24 * 60 * 60}`,
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearAdminRefreshCookie(req: Request, res: Response) {
  const isHttps =
    req.secure ||
    req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase() === 'https';
  const parts = [
    `${ADMIN_REFRESH_COOKIE}=`,
    'Path=/api/blog-admin',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

type AdminVerificationResult =
  | { status: 'ok'; admin: AuthenticatedAdmin }
  | { status: 'expired'; error: string }
  | { status: 'denied'; error: string }
  | { status: 'upstream'; error: string };

async function verifyMasterOrWebsiteAdminDetailed(
  accessToken: string
): Promise<AdminVerificationResult> {
  const cfg = getSupabaseConfig();
  const authApiKey = cfg.publishableKey || cfg.secretKey;
  if (!cfg.authUrl || !cfg.restUrl || !authApiKey) {
    return { status: 'upstream', error: 'Supabase Auth is not configured.' };
  }

  let userRes: globalThis.Response | null = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const r = await fetchWithTimeout(`${cfg.authUrl}/user`, {
        headers: {
          apikey: authApiKey,
          Authorization: `Bearer ${accessToken}`,
        },
      }, 6000);
      userRes = r;
      if (r.ok || r.status < 500) break;
    } catch {
      if (attempt === 1) {
        return { status: 'upstream', error: 'Could not reach Supabase Auth.' };
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  if (!userRes) {
    return { status: 'upstream', error: 'Could not verify authentication with Supabase.' };
  }
  if (userRes.status === 401 || userRes.status === 403) {
    return { status: 'expired', error: 'Admin session expired. Please sign in again.' };
  }
  if (!userRes.ok) {
    return { status: 'upstream', error: 'Temporary Supabase Auth issue. Please retry.' };
  }

  const userData = (await userRes.json()) as { id?: string; email?: string };
  if (!userData.id || !userData.email) {
    return { status: 'expired', error: 'Invalid authentication session.' };
  }

  const secretReady = hasTrueSecretKey(cfg);
  const primaryHeaders = secretReady
    ? buildSupabaseHeaders(cfg.secretKey)
    : buildSupabaseHeaders(authApiKey, accessToken);
  const userJwtHeaders = buildSupabaseHeaders(authApiKey, accessToken);

  async function queryWithFallback(
    pathAndQuery: string
  ): Promise<{ ok: boolean; rows: Array<Record<string, unknown>> }> {
    let sawServerError = false;
    const candidates = secretReady ? [primaryHeaders, userJwtHeaders] : [userJwtHeaders];
    for (const headers of candidates) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const res = await fetchWithTimeout(`${cfg.restUrl}${pathAndQuery}`, { headers }, 6000);
          if (res.ok) {
            const rows = (await res.json()) as Array<Record<string, unknown>>;
            if (Array.isArray(rows) && rows.length > 0) return { ok: true, rows };
            break;
          }
          if (res.status >= 500) {
            sawServerError = true;
            await new Promise((resolve) => setTimeout(resolve, 150));
            continue;
          }
          break;
        } catch {
          sawServerError = true;
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    }
    return { ok: !sawServerError, rows: [] };
  }

  const [siteQuery, adminQuery] = await Promise.all([
    queryWithFallback(
      `/websites?website_id=eq.${encodeURIComponent(WEBSITE_ID)}&select=website_id,website_name,is_active`
    ),
    queryWithFallback(
      `/blog_admins?user_id=eq.${encodeURIComponent(userData.id)}&select=user_id,role,website_id`
    ),
  ]);

  if (!siteQuery.ok || !adminQuery.ok) {
    return {
      status: 'upstream',
      error: 'Temporary database verification error. Please retry.',
    };
  }

  const siteRows = siteQuery.rows as Array<{ website_id: string; is_active?: boolean }>;
  if (siteRows.some((s) => s.website_id === WEBSITE_ID && s.is_active === false)) {
    return {
      status: 'denied',
      error: `Access denied for ${UNIVERSITY_NAME} (${WEBSITE_ID}) CMS.`,
    };
  }
  if (secretReady && siteRows.length === 0) {
    return {
      status: 'denied',
      error: `Access denied for ${UNIVERSITY_NAME} (${WEBSITE_ID}) CMS.`,
    };
  }

  const adminRows = adminQuery.rows as Array<{
    user_id: string;
    role: string;
    website_id: string | null;
  }>;
  const authorized = adminRows.find(
    (row) => row.role === 'master_admin' || row.website_id === WEBSITE_ID
  );
  if (!authorized) {
    return {
      status: 'denied',
      error: `Access denied for ${UNIVERSITY_NAME} (${WEBSITE_ID}) CMS.`,
    };
  }

  return {
    status: 'ok',
    admin: {
      id: userData.id,
      email: userData.email,
      role: authorized.role,
      accessToken,
    },
  };
}

async function verifyMasterOrWebsiteAdmin(
  accessToken: string
): Promise<AuthenticatedAdmin | null> {
  const result = await verifyMasterOrWebsiteAdminDetailed(accessToken);
  return result.status === 'ok' ? result.admin : null;
}

async function requireBlogAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      ok: false,
      code: 'AUTH_REQUIRED',
      error: 'Administrator authentication required.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      ok: false,
      code: 'AUTH_REQUIRED',
      error: 'Invalid authentication token.',
    });
  }

  try {
    const result = await verifyMasterOrWebsiteAdminDetailed(token);
    if (result.status === 'expired') {
      return res.status(401).json({
        ok: false,
        code: 'SESSION_EXPIRED',
        error: result.error,
      });
    }
    if (result.status === 'upstream') {
      return res.status(502).json({
        ok: false,
        error: result.error,
      });
    }
    if (result.status === 'denied') {
      return res.status(403).json({
        ok: false,
        error: result.error,
      });
    }
    req.blogAdmin = result.admin;
    return next();
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Could not verify authentication with Supabase.',
    });
  }
}

async function requireMasterAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  return requireBlogAdmin(req, res, () => {
    if (req.blogAdmin?.role !== 'master_admin') {
      return res.status(403).json({
        ok: false,
        error: 'Only the Master Administrator can manage admin users.',
      });
    }
    return next();
  });
}

function enrichPostRow(row: BlogPostRow, store: CmsStoreData): EnrichedBlogPost {
  const extras = store.postExtras[row.id] || {};
  const resolvedCategoryId = extras.category_id ?? row.category_id ?? null;
  const resolvedAuthorId = extras.author_id ?? row.author_id ?? null;
  const category = resolvedCategoryId
    ? store.categories.find((c) => c.id === resolvedCategoryId)
    : undefined;
  const author = resolvedAuthorId
    ? store.authors.find((a) => a.id === resolvedAuthorId)
    : store.authors[0];

  const effectiveStatus: WorkflowStatus =
    row.status === 'published'
      ? 'published'
      : extras.workflowStatus === 'pending' || extras.workflowStatus === 'scheduled'
      ? extras.workflowStatus
      : 'draft';

  const rowTags = Array.isArray(row.tags) ? row.tags : [];
  const rowFaqs = Array.isArray(row.faqs) ? row.faqs : [];

  return {
    ...row,
    status: effectiveStatus,
    raw_status: row.status,
    category_id: category?.id || resolvedCategoryId || null,
    category_name: category?.name || row.focus_keyword || 'University Insights',
    category_slug: category?.slug || (row.focus_keyword ? slugify(row.focus_keyword) : 'insights'),
    author_id: author?.id || resolvedAuthorId || null,
    author_name: author?.name || `${UNIVERSITY_NAME} Editorial`,
    author_role: author?.role || 'Academic Advisory Desk',
    author_avatar: author?.avatar_url || '',
    author_bio: author?.bio || '',
    tags: Array.isArray(extras.tags) && extras.tags.length > 0 ? extras.tags : rowTags,
    faqs: Array.isArray(extras.faqs) && extras.faqs.length > 0 ? extras.faqs : rowFaqs,
    featured_image_alt: extras.featured_image_alt || row.featured_image_alt || row.title,
    featured_image_title: extras.featured_image_title || row.featured_image_title || row.title,
    primary_keyword: extras.primary_keyword || row.primary_keyword || row.focus_keyword || '',
    robots: extras.robots || row.robots || store.settings.default_robots || 'index, follow',
    og_title: extras.og_title || row.og_title || '',
    og_description: extras.og_description || row.og_description || '',
    og_image: extras.og_image || row.og_image || '',
    scheduled_at: extras.scheduled_at ?? row.scheduled_at ?? null,
    cta_enabled: extras.cta_enabled ?? row.cta_enabled ?? store.settings.default_cta_enabled,
    cta_title: extras.cta_title || row.cta_title || '',
    cta_button_text:
      extras.cta_button_text || row.cta_button_text || store.settings.default_cta_button_text,
    cta_course: extras.cta_course || row.cta_course || '',
    old_slugs: Array.isArray(extras.old_slugs) ? extras.old_slugs : [],
  };
}

async function promoteDueScheduledPosts(): Promise<number> {
  const cfg = getSupabaseConfig();
  if (!cfg.restUrl || !hasTrueSecretKey(cfg)) return 0;

  try {
    const store = await readCmsStore();
    const nowMs = Date.now();
    const dueIds: Array<{ id: string; scheduledAt: string }> = [];

    for (const [postId, extras] of Object.entries(store.postExtras)) {
      if (extras.workflowStatus === 'scheduled' && extras.scheduled_at) {
        const ts = Date.parse(extras.scheduled_at);
        if (!Number.isNaN(ts) && ts <= nowMs) {
          dueIds.push({ id: postId, scheduledAt: extras.scheduled_at });
        }
      }
    }

    if (dueIds.length === 0) return 0;

    let promoted = 0;
    for (const item of dueIds) {
      const patchRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?id=eq.${encodeURIComponent(
          item.id
        )}&website_id=eq.${encodeURIComponent(WEBSITE_ID)}`,
        {
          method: 'PATCH',
          headers: buildSupabaseHeaders(cfg.secretKey),
          body: JSON.stringify({
            status: 'published',
            published_at: item.scheduledAt,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (patchRes.ok) {
        promoted += 1;
        await mutateCmsStore((s) => {
          if (s.postExtras[item.id]) {
            s.postExtras[item.id].workflowStatus = 'published';
          }
        });
      }
    }
    if (promoted > 0) {
      invalidatePublicReadCaches({ posts: true });
    }
    return promoted;
  } catch {
    return 0;
  }
}

function getMirroredPublishedPosts(store: CmsStoreData): EnrichedBlogPost[] {
  const mirror = readRuntimeCache().publishedPostsMirror || {};
  return Object.values(mirror)
    .filter((p) => p && p.website_id === WEBSITE_ID && p.status === 'published')
    .map((p) => {
      const rowShape: BlogPostRow = {
        id: p.id,
        website_id: p.website_id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        featured_image_url: p.featured_image_url,
        meta_title: p.meta_title,
        meta_description: p.meta_description,
        focus_keyword: p.focus_keyword,
        canonical_url: p.canonical_url,
        status: 'published',
        created_by: p.created_by,
        published_at: p.published_at,
        created_at: p.created_at,
        updated_at: p.updated_at,
      };
      return enrichPostRow(rowShape, store);
    })
    .filter((p) => p.status === 'published')
    .sort((a, b) => {
      const ta = Date.parse(a.published_at || a.created_at || '') || 0;
      const tb = Date.parse(b.published_at || b.created_at || '') || 0;
      return tb - ta;
    });
}

function getSnapshotPublishedPosts(store: CmsStoreData): EnrichedBlogPost[] {
  const snapshot = readPublishedFallbackSnapshot();
  if (!snapshot || !Array.isArray(snapshot.posts) || snapshot.posts.length === 0) {
    return [];
  }
  const mergedStore: CmsStoreData = {
    ...store,
    postExtras: { ...(snapshot.postExtras || {}), ...store.postExtras },
    categories:
      store.categories.length > 0
        ? store.categories
        : Array.isArray(snapshot.categories)
        ? snapshot.categories
        : store.categories,
    authors:
      store.authors.length > 0
        ? store.authors
        : Array.isArray(snapshot.authors)
        ? snapshot.authors
        : store.authors,
  };
  return snapshot.posts
    .filter((r) => r && r.website_id === WEBSITE_ID && r.status === 'published')
    .map((r) => enrichPostRow(r, mergedStore))
    .filter((p) => p.status === 'published')
    .sort((a, b) => {
      const ta = Date.parse(a.published_at || a.created_at || '') || 0;
      const tb = Date.parse(b.published_at || b.created_at || '') || 0;
      return tb - ta;
    });
}

async function fetchPublishedAmityPosts(): Promise<EnrichedBlogPost[]> {
  const now = Date.now();
  if (publishedPostsMemCache && publishedPostsMemCache.expiresAt > now) {
    return publishedPostsMemCache.data;
  }

  if (now - lastScheduledCheckAt > 60_000) {
    lastScheduledCheckAt = now;
    await promoteDueScheduledPosts();
  }

  const cfg = getSupabaseConfig();
  const readKey = cfg.secretKey || cfg.publishableKey;
  const store = await readCmsStore();
  const coldFallback = () => {
    const cache = readRuntimeCache();
    if (cache.mirrorInitialized) {
      return getMirroredPublishedPosts(store);
    }
    const mirrored = getMirroredPublishedPosts(store);
    if (mirrored.length > 0) return mirrored;
    return getSnapshotPublishedPosts(store);
  };

  if (!cfg.restUrl || !readKey) {
    const posts = coldFallback();
    publishedPostsMemCache = { data: posts, expiresAt: Date.now() + 20_000 };
    return posts;
  }

  const endpoint = `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
    WEBSITE_ID
  )}&status=eq.published&order=published_at.desc.nullslast,created_at.desc&select=*`;

  try {
    const res = await fetchWithTimeout(endpoint, { headers: buildSupabaseHeaders(readKey) }, 8000);
    if (!res.ok) {
      return coldFallback();
    }
    const rows = (await res.json()) as BlogPostRow[];
    if (!Array.isArray(rows)) {
      return coldFallback();
    }
    const enriched = rows
      .filter((r) => r.website_id === WEBSITE_ID && r.status === 'published')
      .map((r) => enrichPostRow(r, store))
      .filter((p) => p.status === 'published');

    if (enriched.length > 0) {
      syncPublishedPostsMirror(enriched, { replaceAll: true });
      publishedPostsMemCache = { data: enriched, expiresAt: Date.now() + 30_000 };
      return enriched;
    }

    if (hasTrueSecretKey(cfg)) {
      syncPublishedPostsMirror([], { replaceAll: true });
      publishedPostsMemCache = { data: [], expiresAt: Date.now() + 30_000 };
      return [];
    }

    // Production without a service/secret key: Supabase RLS may silently return [] on anon read
    const fallback = coldFallback();
    publishedPostsMemCache = { data: fallback, expiresAt: Date.now() + 20_000 };
    return fallback;
  } catch {
    return coldFallback();
  }
}

async function getAdminDatabaseDiagnostics(publishedBlogCountFromAdmin?: number): Promise<{
  hasSecretKey: boolean;
  publicBlogReadOk: boolean;
  publicStorageReadOk: boolean;
}> {
  const cfg = getSupabaseConfig();
  const secretOk = hasTrueSecretKey(cfg);
  if (secretOk) {
    return { hasSecretKey: true, publicBlogReadOk: true, publicStorageReadOk: true };
  }
  const pubKey = cfg.publishableKey || cfg.secretKey;
  if (!cfg.restUrl || !pubKey) {
    return { hasSecretKey: false, publicBlogReadOk: false, publicStorageReadOk: false };
  }
  try {
    const [anonRes, storageRes] = await Promise.all([
      fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&status=eq.published&select=id&limit=1`,
        { headers: buildSupabaseHeaders(pubKey) },
        5000
      ),
      cfg.storageUrl
        ? fetchWithTimeout(
            `${cfg.storageUrl}/object/list/${BLOG_STORAGE_BUCKET}`,
            {
              method: 'POST',
              headers: buildSupabaseHeaders(pubKey),
              body: JSON.stringify({ prefix: '', limit: 1 }),
            },
            5000
          ).catch(() => null)
        : Promise.resolve(null),
    ]);
    const publicStorageReadOk = Boolean(storageRes && storageRes.ok);
    if (!anonRes.ok) {
      return { hasSecretKey: false, publicBlogReadOk: false, publicStorageReadOk };
    }
    const rows = (await anonRes.json()) as Array<{ id: string }>;
    const blockedByRls =
      typeof publishedBlogCountFromAdmin === 'number' &&
      publishedBlogCountFromAdmin > 0 &&
      (!Array.isArray(rows) || rows.length === 0);
    return {
      hasSecretKey: false,
      publicBlogReadOk: !blockedByRls,
      publicStorageReadOk,
    };
  } catch {
    return { hasSecretKey: false, publicBlogReadOk: false, publicStorageReadOk: false };
  }
}

function parseLeadAttribution(row: RawSupabaseLeadRow) {
  const msg = row.message || '';
  const extractTag = (key: string) => {
    const match = msg.match(new RegExp(`(?:^|\\|\\s*)${key}:\\s*([^|]+)`, 'i'));
    return match ? match[1].trim() : '';
  };

  const universityName = row.university_name || row.website_source || UNIVERSITY_NAME;
  const formName = row.form_name || extractTag('Form') || 'Admission Form';
  const blogTitle = row.source_blog_title || extractTag('BlogTitle') || '';
  const blogSlug = row.source_blog_slug || extractTag('BlogSlug') || '';
  const rawSourceType = row.source_type || extractTag('SourceType') || '';
  const sourceType = rawSourceType
    ? rawSourceType
    : blogSlug || /blog/i.test(formName)
    ? 'blog'
    : /program|certificate|career|connect/i.test(formName)
    ? 'landing_page'
    : 'website';

  const sourcePage = row.source_page || extractTag('Page') || (blogSlug ? `/blogs/${blogSlug}/` : '/');
  const sourceUrl = row.source_url || extractTag('URL') || sourcePage;

  return {
    id: row.id,
    student_name: row.student_name || row.name || '',
    phone: row.mobile || row.phone || '',
    email: row.email || '',
    university_name: universityName,
    university_slug:
      row.university_slug ||
      (/amity/i.test(universityName)
        ? 'amity'
        : /gla/i.test(universityName)
        ? 'gla'
        : /shoolini/i.test(universityName)
        ? 'shoolini'
        : slugify(universityName)),
    course: row.course || 'General Enquiry',
    city: row.city || extractTag('State') || '',
    source_type: sourceType,
    source_page: sourcePage,
    source_url: sourceUrl,
    source_blog_title: blogTitle,
    source_blog_slug: blogSlug,
    form_name: formName,
    crm_status: row.crm_status || 'pending',
    message: msg,
    created_at: row.created_at,
  };
}

function validateAndSanitizeLead(body: unknown): {
  valid: boolean;
  isBotSpam?: boolean;
  data?: LeadPayload;
  errors?: Record<string, string>;
} {
  if (!isPlainObject(body) || hasDangerousKeys(body)) {
    return { valid: false, errors: { form: 'Invalid request payload' } };
  }

  // Honeypot spam protection
  if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
    return { valid: false, isBotSpam: true };
  }

  const errors: Record<string, string> = {};

  const name = sanitizeText(body.name, 100);
  if (name.length < 2) {
    errors.name = 'Please enter a valid full name';
  }

  const email = sanitizeText(body.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Please enter a valid email address';
  }

  const rawCountryCode =
    typeof body.countryCode === 'string'
      ? body.countryCode.replace(/[^0-9]/g, '').slice(0, 5)
      : '91';
  const countryCode = rawCountryCode || '91';

  let phone =
    typeof body.phone === 'string' ? body.phone.replace(/[^0-9]/g, '').slice(0, 15) : '';
  if (countryCode === '91') {
    if (phone.length === 12 && phone.startsWith('91')) {
      phone = phone.slice(2);
    } else if (phone.length === 11 && phone.startsWith('0')) {
      phone = phone.slice(1);
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      errors.phone = 'Enter a valid 10-digit mobile number';
    }
  } else if (phone.length < 5 || phone.length > 15) {
    errors.phone = 'Enter a valid phone number';
  }

  const state = sanitizeText(body.state, 80);
  const course = sanitizeText(body.course, 120);
  const rawSource = typeof body.source === 'string' ? body.source : 'apply_modal';
  const source = ALLOWED_SOURCES.has(rawSource) ? rawSource : 'apply_modal';

  const rawSourceType = typeof body.sourceType === 'string' ? body.sourceType : 'website';
  const sourceType: LeadSourceType = ALLOWED_SOURCE_TYPES.has(rawSourceType as LeadSourceType)
    ? (rawSourceType as LeadSourceType)
    : 'website';

  const sourcePage = sanitizeText(body.sourcePage, 200) || '/';
  const rawSourceUrl = typeof body.sourceUrl === 'string' ? body.sourceUrl.trim().slice(0, 400) : '';
  const sourceUrl = /^https?:\/\//i.test(rawSourceUrl) ? rawSourceUrl : sourcePage;
  const sourceBlogTitle = sanitizeText(body.sourceBlogTitle, 180);
  const sourceBlogSlug = slugify(sanitizeText(body.sourceBlogSlug, 100));
  const formName = sanitizeText(body.formName, 120);
  const consent = body.consent === true;

  if (!consent) {
    errors.consent = 'Consent is required to submit enquiry';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name,
      email,
      countryCode,
      phone,
      state,
      course,
      source,
      sourceType,
      sourcePage,
      sourceUrl,
      sourceBlogTitle,
      sourceBlogSlug,
      formName,
      consent,
    },
  };
}

function validateBlogMutation(
  body: unknown,
  origin: string
): {
  valid: boolean;
  forbiddenWebsite?: boolean;
  data?: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featured_image_url: string | null;
    meta_title: string;
    meta_description: string;
    focus_keyword: string;
    canonical_url: string;
    workflowStatus: WorkflowStatus;
    dbStatus: 'draft' | 'published';
    extras: PostExtras;
  };
  errors?: Record<string, string>;
} {
  if (!isPlainObject(body) || hasDangerousKeys(body)) {
    return { valid: false, errors: { form: 'Invalid blog request payload.' } };
  }

  if (typeof body.website_id === 'string' && body.website_id.trim() !== '') {
    if (body.website_id.trim().toLowerCase() !== WEBSITE_ID) {
      return { valid: false, forbiddenWebsite: true };
    }
  }

  const errors: Record<string, string> = {};
  const title = sanitizeText(body.title, 160);
  if (title.length < 5) {
    errors.title = 'Blog title must be at least 5 characters.';
  }

  const rawSlug = typeof body.slug === 'string' && body.slug.trim() ? body.slug : title;
  const slug = slugify(rawSlug);
  if (!slug || slug.length < 3) {
    errors.slug = 'Please enter a valid SEO slug (letters, numbers, hyphens).';
  }

  const excerpt = sanitizeText(body.excerpt, 350);
  if (excerpt.length < 15) {
    errors.excerpt = 'Short description / excerpt must be at least 15 characters.';
  }

  const content = sanitizeRichBlogHtml(body.content, 80000);
  if (stripHtmlPlain(content).length < 20 && content.length < 30) {
    errors.content = 'Blog content must be at least 30 characters.';
  }

  const rawImg = typeof body.featured_image_url === 'string' ? body.featured_image_url.trim() : '';
  const featured_image_url = rawImg ? (isSafeBlogImageUrl(rawImg) ? rawImg : null) : null;
  if (rawImg && !featured_image_url) {
    errors.featured_image_url = 'Featured image must be a valid https:// or local /blog-images/ URL.';
  }

  const meta_title = sanitizeText(body.meta_title, 100) || title.slice(0, 60);
  const meta_description = sanitizeText(body.meta_description, 250) || excerpt.slice(0, 200);
  const focus_keyword = sanitizeText(body.focus_keyword, 100);
  const primary_keyword = sanitizeText(body.primary_keyword, 100) || focus_keyword;

  const rawCanonical = typeof body.canonical_url === 'string' ? body.canonical_url.trim() : '';
  let canonical_url = origin ? `${origin}/blogs/${slug}/` : `/blogs/${slug}/`;
  if (rawCanonical) {
    if (isSafeHttpsUrl(rawCanonical) || (rawCanonical.startsWith('/') && !rawCanonical.startsWith('//'))) {
      canonical_url = rawCanonical;
    } else {
      errors.canonical_url = 'Canonical URL must be a valid https:// URL or relative path.';
    }
  }

  const rawStatus = typeof body.status === 'string' ? body.status.toLowerCase() : 'draft';
  const workflowStatus: WorkflowStatus =
    rawStatus === 'published' || rawStatus === 'pending' || rawStatus === 'scheduled'
      ? rawStatus
      : 'draft';
  const dbStatus: 'draft' | 'published' = workflowStatus === 'published' ? 'published' : 'draft';

  const scheduledAtRaw =
    typeof body.scheduled_at === 'string' && body.scheduled_at.trim()
      ? body.scheduled_at.trim()
      : null;
  if (workflowStatus === 'scheduled') {
    if (!scheduledAtRaw || Number.isNaN(Date.parse(scheduledAtRaw))) {
      errors.scheduled_at = 'Please provide a valid scheduled date and time.';
    }
  }

  const rawTags = Array.isArray(body.tags)
    ? body.tags.map((t) => sanitizeText(t, 40)).filter(Boolean).slice(0, 15)
    : [];
  const rawFaqs = Array.isArray(body.faqs)
    ? body.faqs
        .filter((f) => isPlainObject(f))
        .map((f) => ({
          question: sanitizeText(f.question, 220),
          answer: sanitizeText(f.answer, 1200),
        }))
        .filter((f) => f.question && f.answer)
        .slice(0, 20)
    : [];

  const ogImgRaw = typeof body.og_image === 'string' ? body.og_image.trim() : '';
  const ogImage = ogImgRaw && isSafeBlogImageUrl(ogImgRaw) ? ogImgRaw : '';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      title,
      slug,
      excerpt,
      content,
      featured_image_url,
      meta_title,
      meta_description,
      focus_keyword,
      canonical_url,
      workflowStatus,
      dbStatus,
      extras: {
        category_id: sanitizeText(body.category_id, 64) || null,
        author_id: sanitizeText(body.author_id, 64) || null,
        tags: rawTags,
        faqs: rawFaqs,
        featured_image_alt: sanitizeText(body.featured_image_alt, 180) || title,
        featured_image_title: sanitizeText(body.featured_image_title, 180) || title,
        primary_keyword,
        robots:
          body.robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
        og_title: sanitizeText(body.og_title, 120),
        og_description: sanitizeText(body.og_description, 220),
        og_image: ogImage,
        workflowStatus,
        scheduled_at: scheduledAtRaw,
        cta_enabled: body.cta_enabled !== false,
        cta_title: sanitizeText(body.cta_title, 160),
        cta_button_text: sanitizeText(body.cta_button_text, 40) || 'Apply Now',
        cta_course: sanitizeText(body.cta_course, 80),
      },
    },
  };
}

function detectImageMagicBytes(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (buf.subarray(0, 3).toString('ascii') === 'GIF') {
    return { mime: 'image/gif', ext: 'gif' };
  }
  return null;
}

function injectAdminNoindexIntoHtml(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>Admin CMS | ${escapeHtml(UNIVERSITY_NAME)}</title>`)
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="noindex, nofollow" />`
    );
}

function injectNotFoundIntoHtml(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>Page Not Found | ${escapeHtml(UNIVERSITY_NAME)}</title>`)
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="noindex, nofollow" />`
    );
}

const STATIC_ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Amity University Online | UGC-Entitled Online Degrees',
    description:
      'Apply for UGC-entitled Online MBA, BBA, BCA, MCA, B.Com & BA degrees from Amity University Online with No-Cost EMI and career support.',
  },
  '/programs': {
    title: 'Online UG & PG Degree Programs | Amity University Online',
    description:
      'Compare all 13 UGC-entitled Online UG, PG, and Integrated Dual Degree programs at Amity University Online including MBA, MCA, BBA, BCA, B.Com, and M.Sc.',
  },
  '/career-services': {
    title: 'Career Services & Placements | Amity University Online',
    description:
      'Explore Amity University Online placement assistance, AI resume builder, virtual job fairs, mock interviews, and 450+ corporate hiring partners.',
  },
  '/scholarships': {
    title: 'Scholarships & Zero-Cost EMI | Amity University Online',
    description:
      'Discover merit scholarships, defence & alumni concessions, and flexible Zero-Cost EMI plans for Amity University Online UG and PG degree programs.',
  },
  '/about-us': {
    title: 'About Us & Global Accreditations | Amity University Online',
    description:
      'Learn about Amity University Online — UGC-entitled digital campus with WASC, WES, AICTE, NIRF, and QS global recognitions serving 250,000+ learners.',
  },
  '/contact-us': {
    title: 'Contact Us & Admissions Helpline | Amity University Online',
    description:
      'Connect with the Amity University Online admissions desk (+91 6388603391) for course fees, eligibility checks, counselling, and application support.',
  },
  '/blogs': {
    title: 'Official Blog & Career Insights | Amity University Online',
    description:
      'Read UGC-entitled online degree guides, admission updates, fee schedules, and career resources from Amity University Online.',
  },
};

function injectPageCanonicalIntoHtml(html: string, reqPath: string, origin: string): string {
  const clean = reqPath.replace(/\/+$/, '') || '/';
  const canonicalPath = clean === '/' ? '/' : `${clean}/`;
  const canonicalUrl = origin ? escapeHtml(`${origin}${canonicalPath}`) : escapeHtml(canonicalPath);
  const ogImgUrl = origin ? escapeHtml(`${origin}/og-cover.jpg`) : '/og-cover.jpg';
  const headExtras = [
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  ].join('\n    ');

  let updated = html
    .replace('content="/og-cover.jpg"', `content="${ogImgUrl}"`)
    .replace('content="/og-cover.jpg"', `content="${ogImgUrl}"`)
    .replace('</head>', `    ${headExtras}\n  </head>`);

  const routeSeo =
    STATIC_ROUTE_SEO[clean] ||
    (clean.startsWith('/programs/')
      ? {
          title: `${clean.replace('/programs/', '').toUpperCase()} Online Degree | ${UNIVERSITY_NAME}`,
          description: `Explore curriculum, fees, eligibility, Zero-Cost EMI, and admission dates for ${clean
            .replace('/programs/', '')
            .toUpperCase()} at ${UNIVERSITY_NAME}.`,
        }
      : clean.startsWith('/blogs/category/')
      ? STATIC_ROUTE_SEO['/blogs']
      : null);

  if (routeSeo) {
    const safeTitle = escapeHtml(routeSeo.title);
    const safeDesc = escapeHtml(routeSeo.description);
    updated = updated
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i,
        `<meta name="description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i,
        `<meta property="og:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i,
        `<meta property="og:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/?>/i,
        `<meta name="twitter:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/?>/i,
        `<meta name="twitter:description" content="${safeDesc}" />`
      );
  }

  return updated;
}

const KNOWN_PROGRAM_SLUGS = new Set([
  'mba',
  'bba',
  'mca',
  'bca',
  'bcom',
  'mcom',
  'ba',
  'msc',
  'ma',
  'mba-exec',
  'mba-executive',
  'executive-mba',
  'bba-mba',
  'bba+mba',
  'bca-mca',
  'bca+mca',
  'bcom-mba',
  'b.com+mba',
  'b.com',
  'm.com',
  'm.sc',
  'master-of-business-administration-online',
  'master-of-business-administration-online-me',
  'bachelor-of-business-administration-online',
  'bachelor-of-business-administration-online-me',
  'master-of-computer-applications-online',
  'master-of-computer-applications-online-me',
  'bachelor-of-computer-applications-online',
  'bachelor-of-computer-applications-online-me',
  'bachelor-of-commerce-online',
  'master-of-commerce-online',
  'bachelor-of-arts-online',
  'master-of-arts-online',
  'master-of-science-data-science-online',
]);

function isKnownPageRoute(reqPath: string): boolean {
  const clean = reqPath.replace(/\/+$/, '') || '/';
  const programMatch = clean.match(/^\/programs\/([a-z0-9.+-]+)$/i);
  if (programMatch && KNOWN_PROGRAM_SLUGS.has(programMatch[1].toLowerCase())) {
    return true;
  }
  return (
    clean === '/' ||
    clean === '/programs' ||
    clean === '/career-services' ||
    clean === '/scholarships' ||
    clean === '/about-us' ||
    clean === '/contact-us' ||
    clean === '/blogs' ||
    clean === '/blog' ||
    /^\/blogs\/category\/[a-z0-9-]+$/i.test(clean) ||
    /^\/(?:blogs|blog)\/[a-z0-9-]+$/i.test(clean) ||
    /^\/admin(?:\/.*)?$/i.test(clean)
  );
}

function injectBlogSeoIntoHtml(html: string, post: EnrichedBlogPost, origin: string): string {
  const defaultCanonical = origin ? `${origin}/blogs/${post.slug}/` : `/blogs/${post.slug}/`;
  const articleUrl = post.canonical_url || defaultCanonical;
  const rawImg = post.og_image || post.featured_image_url || '/og-cover.jpg';
  const imageUrl = rawImg.startsWith('http') ? rawImg : origin ? `${origin}${rawImg}` : rawImg;
  const pageTitle = escapeHtml(`${post.meta_title || post.title} | ${UNIVERSITY_NAME}`);
  const plainSummary =
    stripHtmlPlain(post.meta_description) ||
    stripHtmlPlain(post.excerpt) ||
    stripHtmlPlain(post.content).slice(0, 160);
  const desc = escapeHtml(plainSummary);
  const ogTitle = escapeHtml(post.og_title || `${post.meta_title || post.title} | ${UNIVERSITY_NAME}`);
  const ogDesc = escapeHtml(post.og_description || plainSummary);
  const safeCanonical = escapeHtml(articleUrl);
  const safeImage = escapeHtml(imageUrl);
  const robotsVal = escapeHtml(post.robots || 'index, follow');

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description: plainSummary,
      image: imageUrl,
      author: post.author_name ? { '@type': 'Person', name: post.author_name } : undefined,
      publisher: { '@type': 'CollegeOrUniversity', name: UNIVERSITY_NAME },
      datePublished: post.published_at || post.created_at,
      dateModified: post.updated_at || post.created_at,
      mainEntityOfPage: articleUrl,
      keywords: post.focus_keyword || post.primary_keyword || undefined,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin ? `${origin}/` : '/' },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: origin ? `${origin}/blogs/` : '/blogs/' },
        { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
      ],
    },
  ];

  if (post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const blogPostingSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replace(/</g, '\\u003c');

  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${pageTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${desc}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${robotsVal}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="article" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${ogTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${ogDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${ogTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${ogDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeImage}" />`
    );

  const extraHeadTags = [
    `<link rel="canonical" href="${safeCanonical}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    post.published_at
      ? `<meta property="article:published_time" content="${escapeHtml(post.published_at)}" />`
      : '',
    `<meta property="article:modified_time" content="${escapeHtml(post.updated_at)}" />`,
    `<script id="ssr-blog-jsonld" type="application/ld+json">${blogPostingSchema}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  updated = updated.replace('</head>', `    ${extraHeadTags}\n  </head>`);
  return updated;
}

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(compression({ threshold: 1024 }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    const fwdProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
    const hostHeader = req.get('host') || '';
    const hostLower = hostHeader.toLowerCase();
    const isLocalHost =
      hostLower.startsWith('localhost') ||
      hostLower.startsWith('127.0.0.1') ||
      hostLower.startsWith('0.0.0.0');

    if (IS_PRODUCTION && fwdProto === 'http' && req.path !== '/api/health' && !isLocalHost && hostHeader) {
      return res.redirect(301, `https://${hostHeader}${req.originalUrl}`);
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
    );
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

    const csp = IS_PRODUCTION
      ? [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob: https:",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ')
      : [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob: https:",
          "connect-src 'self' ws: wss: https:",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ');

    res.setHeader('Content-Security-Policy', csp);

    if (IS_PRODUCTION && (req.secure || fwdProto === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    next();
  });

  app.use('/api/blog-admin/upload-image', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '2mb' }));
  app.use(
    '/blog-images/uploads',
    express.static(LOCAL_BLOG_UPLOADS_DIR, { maxAge: '7d', index: false })
  );

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const errObj = err as { status?: number; type?: string } | null;
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      return res.status(413).json({
        ok: false,
        error: 'Uploaded payload is too large. Please keep images under 5 MB.',
      });
    }
    if (err instanceof SyntaxError && 'status' in err) {
      return res.status(400).json({ ok: false, error: 'Malformed JSON payload' });
    }
    return next(err);
  });

  const apiLimiter = createRateLimiter(120, 60 * 1000);
  const leadLimiter = createRateLimiter(20, 15 * 60 * 1000);
  const authLimiter = createRateLimiter(15, 15 * 60 * 1000);
  const refreshLimiter = createRateLimiter(60, 15 * 60 * 1000);

  // Fast non-rate-limited health probe for Render & daily monitoring
  app.get('/api/health', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getSupabaseConfig();
    const databaseConfigured = Boolean(cfg.restUrl && (cfg.secretKey || cfg.publishableKey));
    const checkDb = req.query.check === 'db';

    let dbConnected: boolean | null = null;
    let dbLatencyMs: number | null = null;

    if (checkDb && databaseConfigured) {
      const now = Date.now();
      if (lastHealthDbProbe && now - lastHealthDbProbe.checkedAt < 15_000) {
        dbConnected = lastHealthDbProbe.dbConnected;
        dbLatencyMs = lastHealthDbProbe.dbLatencyMs;
      } else {
        const readKey = cfg.secretKey || cfg.publishableKey;
        const started = Date.now();
        try {
          const r = await fetchWithTimeout(
            `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(WEBSITE_ID)}&select=id&limit=1`,
            { headers: buildSupabaseHeaders(readKey) },
            5000
          );
          dbLatencyMs = Date.now() - started;
          dbConnected = r.ok;
        } catch {
          dbLatencyMs = Date.now() - started;
          dbConnected = false;
        }
        lastHealthDbProbe = {
          checkedAt: now,
          dbConnected,
          dbLatencyMs,
        };
      }
    }

    const healthy = !checkDb || !databaseConfigured || dbConnected === true;
    res.status(healthy ? 200 : 503).json({
      ok: healthy,
      databaseConfigured,
      ...(checkDb ? { dbConnected, dbLatencyMs } : {}),
      hasSecretKey: hasTrueSecretKey(cfg),
      provider: databaseConfigured ? 'supabase' : 'none',
      websiteId: WEBSITE_ID,
      websiteName: WEBSITE_NAME,
      universityName: UNIVERSITY_NAME,
      environment: IS_PRODUCTION ? 'production' : 'development',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  app.use('/api', apiLimiter);

  // Automatic background promotion of due scheduled blog posts
  setInterval(() => {
    promoteDueScheduledPosts().catch(() => undefined);
  }, 60_000);

  // Public admin registration is permanently disabled — only Master Admin can create users
  app.get('/api/blog-admin/status', (_req: Request, res: Response) => {
    const cfg = getSupabaseConfig();
    res.json({
      ok: true,
      mode: 'supabase_auth',
      hasAdmin: true,
      publicSignupEnabled: false,
      configured: Boolean(cfg.authUrl && (cfg.publishableKey || cfg.secretKey)),
      websiteId: WEBSITE_ID,
      websiteName: UNIVERSITY_NAME,
    });
  });

  app.post('/api/blog-admin/setup-first-admin', checkSameOrigin, authLimiter, (_req: Request, res: Response) => {
    return res.status(403).json({
      ok: false,
      error: 'Public administrator registration is disabled. Only the Master Administrator can create users.',
    });
  });

  // Password Reset via Supabase Auth Recovery Email (restricted to existing blog_admins)
  app.post('/api/blog-admin/forgot-password', checkSameOrigin, authLimiter, async (req: Request, res: Response) => {
    if (!isPlainObject(req.body) || hasDangerousKeys(req.body)) {
      return res.status(400).json({ ok: false, error: 'Invalid request.' });
    }
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }

    const cfg = getSupabaseConfig();
    const authApiKey = cfg.publishableKey || cfg.secretKey;
    if (cfg.authUrl && cfg.restUrl && cfg.secretKey && authApiKey) {
      try {
        const usersRes = await fetchWithTimeout(`${cfg.authUrl}/admin/users?page=1&per_page=200`, {
          headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
        });
        const adminsRes = await fetchWithTimeout(`${cfg.restUrl}/blog_admins?select=user_id,role,website_id`, {
          headers: buildSupabaseHeaders(cfg.secretKey),
        });
        if (usersRes.ok && adminsRes.ok) {
          const usersJson = (await usersRes.json()) as {
            users?: Array<{ id?: string; email?: string }>;
          };
          const adminRows = (await adminsRes.json()) as Array<{
            user_id: string;
            role: string;
            website_id: string | null;
          }>;
          const matchedUser = (usersJson.users || []).find(
            (u) => (u.email || '').toLowerCase() === email
          );
          const isAuthorizedAdmin =
            matchedUser?.id &&
            adminRows.some(
              (a) =>
                a.user_id === matchedUser.id &&
                (a.role === 'master_admin' || a.website_id === WEBSITE_ID)
            );
          if (isAuthorizedAdmin) {
            const origin = resolveOrigin(req);
            const recoverPayload: Record<string, string> = { email };
            if (origin) {
              recoverPayload.redirect_to = `${origin}/admin/login`;
            }
            await fetchWithTimeout(`${cfg.authUrl}/recover`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: authApiKey,
              },
              body: JSON.stringify(recoverPayload),
            }).catch(() => undefined);
          }
        }
      } catch {
        // Return generic response to prevent account enumeration
      }
    }

    return res.json({
      ok: true,
      message:
        'If this email is registered as an administrator, a password recovery email has been sent.',
    });
  });

  // Complete password reset using Supabase recovery access_token
  app.post('/api/blog-admin/reset-password', checkSameOrigin, authLimiter, async (req: Request, res: Response) => {
    if (!isPlainObject(req.body) || hasDangerousKeys(req.body)) {
      return res.status(400).json({ ok: false, error: 'Invalid reset payload.' });
    }
    const accessToken = typeof req.body.accessToken === 'string' ? req.body.accessToken.trim() : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
    if (!accessToken || newPassword.length < 8 || newPassword.length > 200) {
      return res.status(400).json({
        ok: false,
        error: 'Provide a valid recovery token and a password of 8 to 200 characters.',
      });
    }

    const cfg = getSupabaseConfig();
    if (!cfg.authUrl || !cfg.secretKey) {
      return res.status(503).json({ ok: false, error: 'Supabase configuration missing.' });
    }

    try {
      const admin = await verifyMasterOrWebsiteAdmin(accessToken);
      if (!admin) {
        return res.status(403).json({
          ok: false,
          error: 'Invalid or expired recovery session for an authorized admin.',
        });
      }

      const updateRes = await fetchWithTimeout(`${cfg.authUrl}/admin/users/${encodeURIComponent(admin.id)}`, {
        method: 'PUT',
        headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
        body: JSON.stringify({ password: newPassword, email_confirm: true }),
      });

      if (!updateRes.ok) {
        return res.status(400).json({ ok: false, error: 'Could not update password.' });
      }

      return res.json({ ok: true });
    } catch {
      return res.status(502).json({ ok: false, error: 'Could not complete password reset.' });
    }
  });

  app.post('/api/blog-admin/login', checkSameOrigin, authLimiter, async (req: Request, res: Response) => {
    if (!isPlainObject(req.body) || hasDangerousKeys(req.body)) {
      return res.status(400).json({ ok: false, error: 'Invalid login payload.' });
    }

    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || password.length < 1 || password.length > 200) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email and password.' });
    }

    const cfg = getSupabaseConfig();
    const authApiKey = cfg.publishableKey || cfg.secretKey;
    if (!cfg.authUrl || !authApiKey) {
      return res.status(503).json({ ok: false, error: 'Supabase Auth is not configured.' });
    }

    try {
      const tokenRes = await fetchWithTimeout(`${cfg.authUrl}/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: authApiKey,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!tokenRes.ok) {
        return res.status(401).json({
          ok: false,
          error: 'Invalid email or password.',
        });
      }

      const authData = (await tokenRes.json()) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        user?: { id?: string; email?: string };
      };

      if (!authData.access_token || !authData.user?.id) {
        return res.status(401).json({ ok: false, error: 'Authentication failed.' });
      }

      const verifyRes = await verifyMasterOrWebsiteAdminDetailed(authData.access_token);
      if (verifyRes.status !== 'ok') {
        if (verifyRes.status === 'upstream') {
          return res.status(502).json({ ok: false, error: verifyRes.error });
        }
        return res.status(403).json({
          ok: false,
          error: `Account ${email} is not authorized to manage ${UNIVERSITY_NAME} (${WEBSITE_ID}) blogs.`,
        });
      }

      const admin = verifyRes.admin;
      if (authData.refresh_token) {
        setAdminRefreshCookie(req, res, authData.refresh_token);
      }

      return res.json({
        ok: true,
        token: authData.access_token,
        refreshToken: authData.refresh_token || null,
        expiresIn: typeof authData.expires_in === 'number' ? authData.expires_in : 3600,
        user: {
          id: admin.id,
          email: admin.email,
          role: admin.role,
          websiteId: WEBSITE_ID,
          websiteName: UNIVERSITY_NAME,
        },
      });
    } catch {
      return res.status(502).json({
        ok: false,
        error: 'Could not reach Supabase Auth. Please try again.',
      });
    }
  });

  app.post('/api/blog-admin/refresh', checkSameOrigin, refreshLimiter, async (req: Request, res: Response) => {
    const bodyToken =
      isPlainObject(req.body) && typeof req.body.refreshToken === 'string'
        ? req.body.refreshToken.trim()
        : '';
    const cookieToken = readCookieValue(req, ADMIN_REFRESH_COOKIE);
    const refreshToken = bodyToken || cookieToken;
    if (!refreshToken) {
      return res.status(401).json({
        ok: false,
        code: 'NO_REFRESH_TOKEN',
        error: 'Session expired. Please sign in again.',
      });
    }

    const cfg = getSupabaseConfig();
    const authApiKey = cfg.publishableKey || cfg.secretKey;
    if (!cfg.authUrl || !authApiKey) {
      return res.status(503).json({ ok: false, error: 'Supabase Auth is not configured.' });
    }

    try {
      const tokenRes = await fetchWithTimeout(`${cfg.authUrl}/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: authApiKey,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!tokenRes.ok) {
        clearAdminRefreshCookie(req, res);
        return res.status(401).json({
          ok: false,
          code: 'REFRESH_EXPIRED',
          error: 'Session expired. Please sign in again.',
        });
      }

      const authData = (await tokenRes.json()) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
      };
      if (!authData.access_token) {
        clearAdminRefreshCookie(req, res);
        return res.status(401).json({ ok: false, error: 'Could not refresh session.' });
      }

      const verifyRes = await verifyMasterOrWebsiteAdminDetailed(authData.access_token);
      if (verifyRes.status === 'upstream') {
        return res.status(502).json({ ok: false, error: verifyRes.error });
      }
      if (verifyRes.status !== 'ok') {
        clearAdminRefreshCookie(req, res);
        return res.status(403).json({ ok: false, error: verifyRes.error });
      }

      const nextRefresh = authData.refresh_token || refreshToken;
      setAdminRefreshCookie(req, res, nextRefresh);

      return res.json({
        ok: true,
        token: authData.access_token,
        refreshToken: nextRefresh,
        expiresIn: typeof authData.expires_in === 'number' ? authData.expires_in : 3600,
        user: {
          id: verifyRes.admin.id,
          email: verifyRes.admin.email,
          role: verifyRes.admin.role,
          websiteId: WEBSITE_ID,
          websiteName: UNIVERSITY_NAME,
        },
      });
    } catch {
      return res.status(502).json({
        ok: false,
        error: 'Could not refresh session with Supabase.',
      });
    }
  });

  app.post('/api/blog-admin/logout', checkSameOrigin, (req: Request, res: Response) => {
    clearAdminRefreshCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/blog-admin/me', requireBlogAdmin, (req: AuthedRequest, res: Response) => {
    const admin = req.blogAdmin!;
    res.json({
      ok: true,
      user: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        websiteId: WEBSITE_ID,
        websiteName: UNIVERSITY_NAME,
      },
    });
  });

  // Master-Admin-Only User Management
  app.get('/api/blog-admin/users', requireMasterAdmin, async (_req: AuthedRequest, res: Response) => {
    const cfg = getSupabaseConfig();
    if (!cfg.restUrl || !cfg.authUrl || !cfg.secretKey) {
      return res.status(503).json({ ok: false, error: 'Supabase configuration missing.' });
    }

    try {
      const [adminsRes, authUsersRes] = await Promise.all([
        fetchWithTimeout(
          `${cfg.restUrl}/blog_admins?select=user_id,role,website_id,created_at&order=created_at.asc`,
          { headers: buildSupabaseHeaders(cfg.secretKey) }
        ),
        fetchWithTimeout(`${cfg.authUrl}/admin/users?page=1&per_page=200`, {
          headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
        }),
      ]);

      if (!adminsRes.ok || !authUsersRes.ok) {
        return res.status(502).json({ ok: false, error: 'Could not load authorized users.' });
      }

      const adminRows = (await adminsRes.json()) as Array<{
        user_id: string;
        role: string;
        website_id: string | null;
        created_at?: string;
      }>;
      const authData = (await authUsersRes.json()) as {
        users?: Array<{
          id: string;
          email?: string;
          last_sign_in_at?: string | null;
          created_at?: string;
        }>;
      };

      const userMap = new Map(
        (authData.users || []).map((u) => [u.id, u])
      );

      const scopedRows = adminRows
        .filter((row) => row.role === 'master_admin' || row.website_id === WEBSITE_ID)
        .map((row) => {
          const authUser = userMap.get(row.user_id);
          return {
            user_id: row.user_id,
            email: authUser?.email || 'Unknown user',
            role: row.role,
            website_id: row.website_id,
            last_sign_in_at: authUser?.last_sign_in_at || null,
            created_at: row.created_at || authUser?.created_at || null,
          };
        });

      return res.json({ ok: true, users: scopedRows });
    } catch {
      return res.status(502).json({ ok: false, error: 'Could not reach Supabase Auth.' });
    }
  });

  async function provisionApprovedAdminUser(params: {
    email: string;
    password: string;
    role: 'website_admin' | 'editor';
  }): Promise<{ ok: true; user: { user_id: string; email: string; role: string; website_id: string } } | { ok: false; status: number; error: string }> {
    const cfg = getSupabaseConfig();
    if (!cfg.restUrl || !cfg.authUrl || !cfg.secretKey) {
      return { ok: false, status: 503, error: 'Supabase configuration missing.' };
    }

    const listRes = await fetchWithTimeout(`${cfg.authUrl}/admin/users?page=1&per_page=200`, {
      headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
    });
    const listData = listRes.ok
      ? ((await listRes.json()) as { users?: Array<{ id: string; email?: string }> })
      : { users: [] };
    const existingAuthUser = (listData.users || []).find(
      (u) => (u.email || '').toLowerCase() === params.email
    );

    let targetUserId = existingAuthUser?.id || '';

    if (targetUserId) {
      const existingAdminRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_admins?user_id=eq.${encodeURIComponent(
          targetUserId
        )}&select=user_id,role,website_id`,
        { headers: buildSupabaseHeaders(cfg.secretKey) }
      );
      if (existingAdminRes.ok) {
        const rows = (await existingAdminRes.json()) as Array<{
          user_id: string;
          role: string;
          website_id: string | null;
        }>;
        if (rows.some((r) => r.role === 'master_admin' || r.website_id === WEBSITE_ID)) {
          return {
            ok: false,
            status: 409,
            error: 'This email is already an authorized admin user.',
          };
        }
        if (rows.length === 0) {
          const updateRes = await fetchWithTimeout(
            `${cfg.authUrl}/admin/users/${encodeURIComponent(targetUserId)}`,
            {
              method: 'PUT',
              headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
              body: JSON.stringify({ password: params.password, email_confirm: true }),
            }
          );
          if (!updateRes.ok) {
            return {
              ok: false,
              status: 400,
              error: 'Could not update credentials for existing user.',
            };
          }
        }
      }
    } else {
      const createRes = await fetchWithTimeout(`${cfg.authUrl}/admin/users`, {
        method: 'POST',
        headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
        body: JSON.stringify({
          email: params.email,
          password: params.password,
          email_confirm: true,
        }),
      });
      if (!createRes.ok) {
        const errJson = (await createRes.json().catch(() => ({}))) as {
          msg?: string;
          message?: string;
        };
        const detail = sanitizeText(errJson.msg || errJson.message || '', 140);
        return {
          ok: false,
          status: 400,
          error: detail || 'Could not create user in Supabase Auth.',
        };
      }
      const created = (await createRes.json()) as { id?: string };
      if (!created.id) {
        return { ok: false, status: 502, error: 'Invalid user ID returned.' };
      }
      targetUserId = created.id;
    }

    const insertAdminRes = await fetchWithTimeout(`${cfg.restUrl}/blog_admins`, {
      method: 'POST',
      headers: buildSupabaseHeaders(cfg.secretKey),
      body: JSON.stringify({
        user_id: targetUserId,
        role: params.role,
        website_id: WEBSITE_ID,
      }),
    });
    if (!insertAdminRes.ok) {
      return {
        ok: false,
        status: 502,
        error: 'User created in Auth, but could not assign admin permissions.',
      };
    }

    return {
      ok: true,
      user: {
        user_id: targetUserId,
        email: params.email,
        role: params.role,
        website_id: WEBSITE_ID,
      },
    };
  }

  async function resolveMasterNotificationEmail(fallbackEmail: string): Promise<string> {
    const configured = sanitizeText(process.env.MASTER_ADMIN_EMAIL || '', 160).toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(configured)) {
      return configured;
    }
    return fallbackEmail;
  }

  async function sendMasterApprovalNotificationEmail(params: {
    toEmail: string;
    requestedEmail: string;
    requestedRole: string;
    requestedByEmail: string;
    allowUrl: string;
    denyUrl: string;
  }): Promise<{ sent: boolean; reason?: string }> {
    const resendKey = process.env.RESEND_API_KEY?.trim() || '';
    if (!resendKey) {
      return { sent: false, reason: 'RESEND_API_KEY not configured' };
    }
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || `${UNIVERSITY_NAME} Security <onboarding@resend.dev>`;

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#13294b;margin:0 0 12px;">Admin Account Approval Required</h2>
        <p style="color:#334155;font-size:14px;line-height:1.5;">
          A request was submitted to grant admin portal access on <strong>${escapeHtml(UNIVERSITY_NAME)}</strong>:
        </p>
        <ul style="color:#1e293b;font-size:14px;line-height:1.7;background:#f8fafc;padding:14px 20px;border-radius:8px;list-style:none;">
          <li><strong>New User Email:</strong> ${escapeHtml(params.requestedEmail)}</li>
          <li><strong>Role:</strong> ${escapeHtml(params.requestedRole)}</li>
          <li><strong>Requested By:</strong> ${escapeHtml(params.requestedByEmail)}</li>
        </ul>
        <p style="color:#475569;font-size:13px;">The account will NOT be created until you click <strong>Allow &amp; Create Admin</strong> below (expires in 30 minutes):</p>
        <div style="margin:20px 0;">
          <a href="${escapeHtml(params.allowUrl)}" style="display:inline-block;background:#13294b;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:8px;font-weight:bold;font-size:14px;margin-right:10px;">Allow &amp; Create Admin</a>
          <a href="${escapeHtml(params.denyUrl)}" style="display:inline-block;background:#fee2e2;color:#b91c1c;text-decoration:none;padding:11px 18px;border-radius:8px;font-weight:bold;font-size:14px;">Reject Request</a>
        </div>
      </div>
    `;

    try {
      const emailRes = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.toEmail],
          subject: `Approve New Admin User: ${params.requestedEmail} (${UNIVERSITY_NAME})`,
          html: htmlBody,
        }),
      });
      if (!emailRes.ok) {
        return { sent: false, reason: 'Email provider rejected request' };
      }
      return { sent: true };
    } catch {
      return { sent: false, reason: 'Failed to reach email service' };
    }
  }

  app.get('/api/blog-admin/pending-approvals', requireMasterAdmin, async (_req: AuthedRequest, res: Response) => {
    const store = await readCmsStore();
    const list = (store.pendingAdminApprovals || [])
      .filter((item) => Date.parse(item.expires_at) > Date.now())
      .map((item) => ({
        id: item.id,
        email: item.email,
        role: item.role,
        website_id: item.website_id,
        requested_by_email: item.requested_by_email,
        email_sent: item.email_sent,
        expires_at: item.expires_at,
        created_at: item.created_at,
      }));
    return res.json({ ok: true, approvals: list });
  });

  app.post(
    '/api/blog-admin/pending-approvals/:id/decision',
    checkSameOrigin,
    requireMasterAdmin,
    async (req: AuthedRequest, res: Response) => {
      const id = sanitizeText(req.params.id, 64);
      const decision = req.body?.decision === 'deny' ? 'deny' : 'allow';
      if (!id) {
        return res.status(400).json({ ok: false, error: 'Invalid approval ID.' });
      }

      let matched: PendingAdminApproval | undefined;
      await mutateCmsStore((store) => {
        const idx = (store.pendingAdminApprovals || []).findIndex((p) => p.id === id);
        if (idx >= 0) {
          matched = store.pendingAdminApprovals[idx];
          store.pendingAdminApprovals.splice(idx, 1);
        }
      });

      if (!matched || Date.parse(matched.expires_at) <= Date.now()) {
        return res.status(404).json({ ok: false, error: 'Pending approval request expired or not found.' });
      }

      if (decision === 'deny') {
        return res.json({ ok: true, status: 'denied' });
      }

      const plainPassword = decryptPendingPassword(matched.encrypted_password);
      if (!plainPassword) {
        return res.status(500).json({ ok: false, error: 'Could not decrypt pending credentials.' });
      }

      const result = await provisionApprovedAdminUser({
        email: matched.email,
        password: plainPassword,
        role: matched.role,
      });
      if (!result.ok) {
        return res.status(result.status).json({ ok: false, error: result.error });
      }

      return res.status(201).json({ ok: true, status: 'approved', user: result.user });
    }
  );

  app.get('/api/blog-admin/approve-user', async (req: Request, res: Response) => {
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const decision = req.query.decision === 'deny' ? 'deny' : 'allow';
    if (!/^[a-f0-9]{32,128}$/i.test(token)) {
      return res
        .status(400)
        .type('text/html')
        .send('<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Invalid Approval Link</h2><p>This approval link is malformed or expired.</p></body></html>');
    }

    const tokenHash = hashApprovalToken(token);
    const store = await readCmsStore();
    const matched = (store.pendingAdminApprovals || []).find(
      (item) => timingSafeHexEquals(item.token_hash, tokenHash) && Date.parse(item.expires_at) > Date.now()
    );

    if (!matched) {
      return res
        .status(404)
        .type('text/html')
        .send('<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Approval Request Expired</h2><p>This request was already processed or has expired.</p></body></html>');
    }

    const isAllow = decision === 'allow';
    return res
      .status(200)
      .type('text/html')
      .send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Confirm Admin Approval</title></head>
<body style="font-family:Arial,sans-serif;background:#f8fafc;padding:32px;">
  <div style="max-width:460px;margin:40px auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:28px;text-align:center;">
    <h2 style="color:#13294b;margin:0 0 10px;">${isAllow ? 'Allow Admin Creation?' : 'Reject Admin Request?'}</h2>
    <p style="color:#475569;font-size:14px;line-height:1.5;">
      User: <strong>${escapeHtml(matched.email)}</strong><br/>
      Role: <strong>${escapeHtml(matched.role)}</strong>
    </p>
    <form method="POST" action="/api/blog-admin/approve-user" style="margin-top:22px;">
      <input type="hidden" name="token" value="${escapeHtml(token)}" />
      <input type="hidden" name="decision" value="${escapeHtml(decision)}" />
      <button type="submit" style="background:${isAllow ? '#13294b' : '#dc2626'};color:#fff;border:none;padding:12px 22px;border-radius:8px;font-weight:bold;font-size:14px;cursor:pointer;">
        ${isAllow ? 'Confirm Allow &amp; Create Admin' : 'Confirm Reject Request'}
      </button>
    </form>
  </div>
</body>
</html>`);
  });

  app.post(
    '/api/blog-admin/approve-user',
    express.urlencoded({ extended: false }),
    checkSameOrigin,
    authLimiter,
    async (req: Request, res: Response) => {
      const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
      const decision = req.body?.decision === 'deny' ? 'deny' : 'allow';
      if (!/^[a-f0-9]{32,128}$/i.test(token)) {
        return res.status(400).type('text/html').send('<h3>Invalid token.</h3>');
      }

      const tokenHash = hashApprovalToken(token);
      let matched: PendingAdminApproval | undefined;
      await mutateCmsStore((store) => {
        const idx = (store.pendingAdminApprovals || []).findIndex((item) =>
          timingSafeHexEquals(item.token_hash, tokenHash)
        );
        if (idx >= 0) {
          matched = store.pendingAdminApprovals[idx];
          store.pendingAdminApprovals.splice(idx, 1);
        }
      });

      if (!matched || Date.parse(matched.expires_at) <= Date.now()) {
        return res
          .status(404)
          .type('text/html')
          .send('<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Link Expired or Already Used</h2></body></html>');
      }

      if (decision === 'deny') {
        return res
          .status(200)
          .type('text/html')
          .send(`<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Request Rejected</h2><p>Admin creation for <strong>${escapeHtml(matched.email)}</strong> has been blocked.</p></body></html>`);
      }

      const plainPassword = decryptPendingPassword(matched.encrypted_password);
      if (!plainPassword) {
        return res.status(500).type('text/html').send('<h3>Could not decrypt pending approval credentials.</h3>');
      }

      const result = await provisionApprovedAdminUser({
        email: matched.email,
        password: plainPassword,
        role: matched.role,
      });

      if (!result.ok) {
        return res
          .status(result.status)
          .type('text/html')
          .send(`<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Could Not Create Admin</h2><p>${escapeHtml(result.error)}</p></body></html>`);
      }

      return res
        .status(200)
        .type('text/html')
        .send(`<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2 style="color:#065f46;">Admin Approved &amp; Created!</h2><p><strong>${escapeHtml(matched.email)}</strong> can now sign in at <a href="/admin">/admin</a>.</p></body></html>`);
    }
  );

  app.post(
    '/api/blog-admin/users',
    checkSameOrigin,
    requireMasterAdmin,
    async (req: AuthedRequest, res: Response) => {
      if (!isPlainObject(req.body) || hasDangerousKeys(req.body)) {
        return res.status(400).json({ ok: false, error: 'Invalid user payload.' });
      }

      const email = sanitizeText(req.body.email, 160).toLowerCase();
      const password = typeof req.body.password === 'string' ? req.body.password : '';
      const rawRole = typeof req.body.role === 'string' ? req.body.role.trim() : 'website_admin';
      const role: 'website_admin' | 'editor' = rawRole === 'editor' ? 'editor' : 'website_admin';
      const requireEmailApproval = req.body.requireEmailApproval !== false;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      }
      if (password.length < 8 || password.length > 200) {
        return res.status(400).json({
          ok: false,
          error: 'Password must be between 8 and 200 characters.',
        });
      }

      const cfg = getSupabaseConfig();
      if (!cfg.restUrl || !cfg.authUrl || !cfg.secretKey) {
        return res.status(503).json({ ok: false, error: 'Supabase configuration missing.' });
      }

      try {
        // Check if already authorized
        const listRes = await fetchWithTimeout(`${cfg.authUrl}/admin/users?page=1&per_page=200`, {
          headers: buildSupabaseHeaders(cfg.secretKey, cfg.secretKey),
        });
        const listData = listRes.ok
          ? ((await listRes.json()) as { users?: Array<{ id: string; email?: string }> })
          : { users: [] };
        const existingAuthUser = (listData.users || []).find(
          (u) => (u.email || '').toLowerCase() === email
        );
        if (existingAuthUser?.id) {
          const existingAdminRes = await fetchWithTimeout(
            `${cfg.restUrl}/blog_admins?user_id=eq.${encodeURIComponent(
              existingAuthUser.id
            )}&select=user_id,role,website_id`,
            { headers: buildSupabaseHeaders(cfg.secretKey) }
          );
          if (existingAdminRes.ok) {
            const rows = (await existingAdminRes.json()) as Array<{
              role: string;
              website_id: string | null;
            }>;
            if (rows.some((r) => r.role === 'master_admin' || r.website_id === WEBSITE_ID)) {
              return res.status(409).json({
                ok: false,
                error: 'This email is already an authorized admin user.',
              });
            }
          }
        }

        if (!requireEmailApproval) {
          const directResult = await provisionApprovedAdminUser({ email, password, role });
          if (!directResult.ok) {
            return res.status(directResult.status).json({ ok: false, error: directResult.error });
          }
          return res.status(201).json({ ok: true, pending: false, user: directResult.user });
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        const approvalId = crypto.randomUUID();
        const now = new Date();
        const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
        const masterEmail = await resolveMasterNotificationEmail(req.blogAdmin!.email);
        const origin = resolveOrigin(req);
        const allowUrl = `${origin}/api/blog-admin/approve-user?token=${rawToken}&decision=allow`;
        const denyUrl = `${origin}/api/blog-admin/approve-user?token=${rawToken}&decision=deny`;

        const emailResult = await sendMasterApprovalNotificationEmail({
          toEmail: masterEmail,
          requestedEmail: email,
          requestedRole: role,
          requestedByEmail: req.blogAdmin!.email,
          allowUrl,
          denyUrl,
        });

        await mutateCmsStore((store) => {
          store.pendingAdminApprovals = (store.pendingAdminApprovals || []).filter(
            (p) => p.email !== email && Date.parse(p.expires_at) > Date.now()
          );
          store.pendingAdminApprovals.push({
            id: approvalId,
            email,
            role,
            website_id: WEBSITE_ID,
            encrypted_password: encryptPendingPassword(password),
            requested_by_email: req.blogAdmin!.email,
            token_hash: hashApprovalToken(rawToken),
            expires_at: expiresAt,
            created_at: now.toISOString(),
            email_sent: emailResult.sent,
          });
        });

        return res.status(202).json({
          ok: true,
          pending: true,
          approvalId,
          emailSent: emailResult.sent,
          masterEmail,
          expiresAt,
        });
      } catch {
        return res.status(502).json({ ok: false, error: 'Failed to create user.' });
      }
    }
  );

  app.delete(
    '/api/blog-admin/users/:userId',
    checkSameOrigin,
    requireMasterAdmin,
    async (req: AuthedRequest, res: Response) => {
      const userId = String(req.params.userId || '').trim();
      if (!isUuid(userId)) {
        return res.status(400).json({ ok: false, error: 'Invalid user ID.' });
      }
      if (userId === req.blogAdmin!.id) {
        return res.status(400).json({
          ok: false,
          error: 'You cannot remove your own Master Administrator access.',
        });
      }

      const cfg = getSupabaseConfig();
      if (!cfg.restUrl || !cfg.secretKey) {
        return res.status(503).json({ ok: false, error: 'Supabase configuration missing.' });
      }

      const checkRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_admins?user_id=eq.${encodeURIComponent(
          userId
        )}&select=user_id,role,website_id`,
        { headers: buildSupabaseHeaders(cfg.secretKey) }
      );
      if (checkRes.ok) {
        const rows = (await checkRes.json()) as Array<{ role: string; website_id: string | null }>;
        if (rows.some((r) => r.role === 'master_admin')) {
          return res.status(403).json({
            ok: false,
            error: 'Master Administrator accounts cannot be removed here.',
          });
        }
      }

      const delRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_admins?user_id=eq.${encodeURIComponent(
          userId
        )}&website_id=eq.${encodeURIComponent(WEBSITE_ID)}`,
        {
          method: 'DELETE',
          headers: buildSupabaseHeaders(cfg.secretKey),
        }
      );

      if (!delRes.ok) {
        return res.status(502).json({ ok: false, error: 'Could not revoke admin access.' });
      }

      return res.json({ ok: true });
    }
  );

  // Public CMS config (Categories & Global CTA settings only — zero secrets/PII)
  app.get('/api/cms/public-config', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const store = await readCmsStore();
    res.json({
      ok: true,
      categories: store.categories,
      settings: store.settings,
    });
  });

  // Upload Image to Supabase Storage & register in Media Library
  app.post(
    '/api/blog-admin/upload-image',
    checkSameOrigin,
    requireBlogAdmin,
    async (req: AuthedRequest, res: Response) => {
      if (!isPlainObject(req.body) || hasDangerousKeys(req.body)) {
        return res.status(400).json({ ok: false, error: 'Invalid upload payload.' });
      }

      const base64Raw = typeof req.body.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
      const cleanBase64 = base64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (!cleanBase64) {
        return res.status(400).json({ ok: false, error: 'Image data is required.' });
      }

      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        return res.status(400).json({ ok: false, error: 'Image size must be under 5 MB.' });
      }

      const detected = detectImageMagicBytes(buffer);
      if (!detected) {
        return res.status(400).json({
          ok: false,
          error: 'Only JPG, PNG, WEBP, and GIF image files are supported.',
        });
      }

      const cfg = getSupabaseConfig();
      const useSecretKey = hasTrueSecretKey(cfg);
      const storageApiKey = useSecretKey ? cfg.secretKey : cfg.publishableKey || cfg.secretKey;
      const storageBearer = useSecretKey ? cfg.secretKey : req.blogAdmin!.accessToken;

      const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const objectKey = `${WEBSITE_ID}/${fileName}`;
      const mediaId = `med-${crypto.randomBytes(6).toString('hex')}`;

      const saveLocalFallback = async (reason: string) => {
        await fs.promises.mkdir(LOCAL_BLOG_UPLOADS_DIR, { recursive: true });
        await fs.promises.writeFile(path.join(LOCAL_BLOG_UPLOADS_DIR, fileName), buffer);
        const distUploadsDir = path.resolve(__dirname, 'dist', 'blog-images', 'uploads');
        if (fs.existsSync(path.resolve(__dirname, 'dist'))) {
          await fs.promises.mkdir(distUploadsDir, { recursive: true }).catch(() => undefined);
          await fs.promises.writeFile(path.join(distUploadsDir, fileName), buffer).catch(() => undefined);
        }

        const localUrl = `/blog-images/uploads/${fileName}`;
        const localAsset: CmsMediaMeta = {
          id: mediaId,
          website_id: WEBSITE_ID,
          url: localUrl,
          storage_path: `local/${fileName}`,
          title: sanitizeText(req.body.title, 120) || fileName,
          alt_text: sanitizeText(req.body.altText, 180) || '',
          mime_type: detected.mime,
          size_bytes: buffer.length,
          created_at: new Date().toISOString(),
        };
        await mutateCmsStore((store) => {
          store.media[localAsset.storage_path] = localAsset;
        }).catch(() => undefined);

        console.warn(`Image stored in local fallback (${reason}): ${localUrl}`);
        return res.status(201).json({
          ok: true,
          url: localUrl,
          asset: localAsset,
          fallbackStorage: 'local',
        });
      };

      if (!cfg.storageUrl || !storageApiKey || !storageBearer) {
        try {
          return await saveLocalFallback('supabase_unconfigured');
        } catch {
          return res.status(503).json({
            ok: false,
            error: 'Supabase Storage is not configured on the server.',
          });
        }
      }

      try {
        if (useSecretKey) {
          const bucketCheck = await fetchWithTimeout(`${cfg.storageUrl}/bucket/${BLOG_STORAGE_BUCKET}`, {
            headers: buildSupabaseHeaders(cfg.secretKey),
          });
          if (!bucketCheck.ok) {
            await fetchWithTimeout(`${cfg.storageUrl}/bucket`, {
              method: 'POST',
              headers: buildSupabaseHeaders(cfg.secretKey),
              body: JSON.stringify({
                id: BLOG_STORAGE_BUCKET,
                name: BLOG_STORAGE_BUCKET,
                public: true,
                file_size_limit: 5242880,
                allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
              }),
            }).catch(() => undefined);
          }
        }

        const uploadRes = await fetchWithTimeout(
          `${cfg.storageUrl}/object/${BLOG_STORAGE_BUCKET}/${objectKey}`,
          {
            method: 'POST',
            headers: {
              apikey: storageApiKey,
              Authorization: `Bearer ${storageBearer}`,
              'Content-Type': detected.mime,
              'x-upsert': 'false',
            },
            body: new Uint8Array(buffer),
          },
          15000
        );

        if (!uploadRes.ok) {
          const errRaw = (await uploadRes.text().catch(() => '')).slice(0, 300);
          let parsedErr = '';
          try {
            const j = JSON.parse(errRaw) as { message?: string; error?: string; statusCode?: string };
            parsedErr = j.message || j.error || '';
          } catch {
            parsedErr = errRaw;
          }
          console.error(`Supabase storage upload failed (${uploadRes.status}): ${errRaw}`);

          const isRlsOrPermissionFailure =
            !useSecretKey ||
            uploadRes.status === 401 ||
            uploadRes.status === 403 ||
            /403|row-level security|Unauthorized|AccessDenied/i.test(errRaw);

          if (isRlsOrPermissionFailure || uploadRes.status >= 500 || uploadRes.status === 404) {
            try {
              return await saveLocalFallback(`supabase_http_${uploadRes.status}`);
            } catch {
              // Fall through to structured error
            }
          }

          return res.status(uploadRes.status === 401 || uploadRes.status === 403 ? 403 : 502).json({
            ok: false,
            error:
              parsedErr
                ? `Failed to upload image to Supabase Storage: ${parsedErr}`
                : `Failed to upload image to Supabase Storage (HTTP ${uploadRes.status}).`,
          });
        }

        const publicUrl = `${cfg.storageUrl}/object/public/${BLOG_STORAGE_BUCKET}/${objectKey}`;
        const asset: CmsMediaMeta = {
          id: mediaId,
          website_id: WEBSITE_ID,
          url: publicUrl,
          storage_path: objectKey,
          title: sanitizeText(req.body.title, 120) || fileName,
          alt_text: sanitizeText(req.body.altText, 180) || '',
          mime_type: detected.mime,
          size_bytes: buffer.length,
          created_at: new Date().toISOString(),
        };

        await mutateCmsStore((store) => {
          store.media[objectKey] = asset;
        }).catch(() => undefined);

        return res.status(201).json({
          ok: true,
          url: publicUrl,
          asset,
        });
      } catch (uploadErr) {
        console.error('Supabase storage upload exception:', uploadErr);
        try {
          return await saveLocalFallback('supabase_network_exception');
        } catch {
          return res.status(502).json({
            ok: false,
            error: 'Storage upload request failed.',
          });
        }
      }
    }
  );

  // Admin Media Library CRUD
  app.get('/api/admin/media', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getSupabaseConfig();
    const store = await readCmsStore();
    const itemsMap = new Map<string, CmsMediaMeta>();

    for (const meta of Object.values(store.media)) {
      itemsMap.set(meta.storage_path, meta);
    }

    // Include locally stored fallback images if present
    try {
      if (fs.existsSync(LOCAL_BLOG_UPLOADS_DIR)) {
        const localFiles = await fs.promises.readdir(LOCAL_BLOG_UPLOADS_DIR);
        for (const fName of localFiles) {
          if (!/\.(jpe?g|png|webp|gif)$/i.test(fName)) continue;
          const storagePath = `local/${fName}`;
          if (!itemsMap.has(storagePath)) {
            const stat = await fs.promises.stat(path.join(LOCAL_BLOG_UPLOADS_DIR, fName)).catch(() => null);
            itemsMap.set(storagePath, {
              id: `local-${slugify(fName)}`,
              website_id: WEBSITE_ID,
              url: `/blog-images/uploads/${fName}`,
              storage_path: storagePath,
              title: fName,
              alt_text: '',
              mime_type: fName.endsWith('.png')
                ? 'image/png'
                : fName.endsWith('.webp')
                ? 'image/webp'
                : fName.endsWith('.gif')
                ? 'image/gif'
                : 'image/jpeg',
              size_bytes: stat?.size || 0,
              created_at: stat ? stat.mtime.toISOString() : new Date().toISOString(),
            });
          }
        }
      }
    } catch {
      // Ignore local directory scan failures
    }

    const useSecretKey = hasTrueSecretKey(cfg);
    const listApiKey = useSecretKey ? cfg.secretKey : cfg.publishableKey || cfg.secretKey;
    const listBearer = useSecretKey ? cfg.secretKey : req.blogAdmin?.accessToken || '';

    if (cfg.storageUrl && listApiKey && listBearer) {
      try {
        const listRes = await fetchWithTimeout(`${cfg.storageUrl}/object/list/${BLOG_STORAGE_BUCKET}`, {
          method: 'POST',
          headers: {
            apikey: listApiKey,
            Authorization: `Bearer ${listBearer}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefix: WEBSITE_ID, limit: 100, offset: 0 }),
        });
        if (listRes.ok) {
          const objs = (await listRes.json()) as Array<{
            name: string;
            id?: string;
            created_at?: string;
            metadata?: { mimetype?: string; size?: number };
          }>;
          for (const obj of objs) {
            if (!obj.name || obj.name.endsWith('/')) continue;
            const storagePath = `${WEBSITE_ID}/${obj.name}`;
            if (!itemsMap.has(storagePath)) {
              itemsMap.set(storagePath, {
                id: obj.id || `med-${slugify(obj.name)}`,
                website_id: WEBSITE_ID,
                url: `${cfg.storageUrl}/object/public/${BLOG_STORAGE_BUCKET}/${storagePath}`,
                storage_path: storagePath,
                title: obj.name,
                alt_text: '',
                mime_type: obj.metadata?.mimetype || 'image/jpeg',
                size_bytes: obj.metadata?.size || 0,
                created_at: obj.created_at || new Date().toISOString(),
              });
            }
          }
        }
      } catch {
        // Fallback cleanly to stored metadata
      }
    }

    const items = Array.from(itemsMap.values()).sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
    res.json({ ok: true, items });
  });

  app.patch('/api/admin/media/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const mediaId = sanitizeText(req.params.id, 120);
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ ok: false, error: 'Invalid payload.' });
    }
    const updated = await mutateCmsStore((store) => {
      const entry = Object.entries(store.media).find(([, v]) => v.id === mediaId);
      if (!entry) return null;
      const [key, item] = entry;
      store.media[key] = {
        ...item,
        title: sanitizeText(req.body.title, 120),
        alt_text: sanitizeText(req.body.alt_text, 180),
      };
      return store.media[key];
    });
    if (!updated) return res.status(404).json({ ok: false, error: 'Media asset not found.' });
    res.json({ ok: true, asset: updated });
  });

  app.delete('/api/admin/media/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const mediaId = sanitizeText(req.params.id, 120);
    const cfg = getSupabaseConfig();
    const removed = await mutateCmsStore((store) => {
      const entry = Object.entries(store.media).find(([, v]) => v.id === mediaId);
      if (!entry) return null;
      const [key, item] = entry;
      delete store.media[key];
      return item;
    });

    if (!removed && mediaId.startsWith('local-')) {
      try {
        if (fs.existsSync(LOCAL_BLOG_UPLOADS_DIR)) {
          const files = await fs.promises.readdir(LOCAL_BLOG_UPLOADS_DIR);
          const matched = files.find((f) => `local-${slugify(f)}` === mediaId);
          if (matched) {
            await fs.promises.unlink(path.join(LOCAL_BLOG_UPLOADS_DIR, path.basename(matched))).catch(() => undefined);
            return res.json({ ok: true });
          }
        }
      } catch {
        // Ignore
      }
    }

    if (!removed) return res.status(404).json({ ok: false, error: 'Media asset not found.' });

    if (removed.storage_path.startsWith('local/')) {
      const safeName = path.basename(removed.storage_path.slice('local/'.length));
      await fs.promises.unlink(path.join(LOCAL_BLOG_UPLOADS_DIR, safeName)).catch(() => undefined);
    } else if (cfg.storageUrl && removed.storage_path.startsWith(`${WEBSITE_ID}/`)) {
      const useSecret = hasTrueSecretKey(cfg);
      const delKey = useSecret ? cfg.secretKey : cfg.publishableKey || cfg.secretKey;
      const delBearer = useSecret ? cfg.secretKey : req.blogAdmin?.accessToken || '';
      if (delKey && delBearer) {
        await fetchWithTimeout(
          `${cfg.storageUrl}/object/${BLOG_STORAGE_BUCKET}/${removed.storage_path}`,
          {
            method: 'DELETE',
            headers: {
              apikey: delKey,
              Authorization: `Bearer ${delBearer}`,
            },
          }
        ).catch(() => undefined);
      }
    }
    res.json({ ok: true });
  });

  // Categories CRUD
  app.get('/api/admin/categories', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getSupabaseConfig();
    const store = await readCmsStore();
    const postsRes = await fetchWithTimeout(
      `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
        WEBSITE_ID
      )}&select=id`,
      { headers: buildAdminRestHeaders(cfg, req.blogAdmin!) }
    ).catch(() => null);
    const postRows = postsRes && postsRes.ok ? ((await postsRes.json()) as Array<{ id: string }>) : [];
    const activePostIds = new Set(postRows.map((p) => p.id));

    const categories = store.categories.map((cat) => ({
      ...cat,
      postCount: Object.entries(store.postExtras).filter(
        ([pid, ex]) => activePostIds.has(pid) && ex.category_id === cat.id
      ).length,
    }));
    res.json({ ok: true, categories });
  });

  app.post('/api/admin/categories', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid payload.' });
    const name = sanitizeText(req.body.name, 80);
    const slug = slugify(sanitizeText(req.body.slug, 90) || name);
    const description = sanitizeText(req.body.description, 300);
    if (name.length < 2 || !slug) {
      return res.status(400).json({ ok: false, error: 'Category name and valid slug are required.' });
    }

    const result = await mutateCmsStore((store) => {
      if (store.categories.some((c) => c.slug === slug)) {
        return { error: 'A category with this slug already exists.' };
      }
      const now = new Date().toISOString();
      const cat: CmsCategory = {
        id: `cat-${crypto.randomBytes(5).toString('hex')}`,
        website_id: WEBSITE_ID,
        name,
        slug,
        description,
        created_at: now,
        updated_at: now,
      };
      store.categories.push(cat);
      return { cat };
    });

    if ('error' in result) return res.status(409).json({ ok: false, error: result.error });
    res.status(201).json({ ok: true, category: result.cat });
  });

  app.put('/api/admin/categories/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid payload.' });
    const name = sanitizeText(req.body.name, 80);
    const slug = slugify(sanitizeText(req.body.slug, 90) || name);
    const description = sanitizeText(req.body.description, 300);
    if (name.length < 2 || !slug) {
      return res.status(400).json({ ok: false, error: 'Category name and slug are required.' });
    }

    const result = await mutateCmsStore((store) => {
      const idx = store.categories.findIndex((c) => c.id === id);
      if (idx === -1) return { notFound: true };
      if (store.categories.some((c) => c.slug === slug && c.id !== id)) {
        return { conflict: 'Duplicate category slug.' };
      }
      store.categories[idx] = {
        ...store.categories[idx],
        name,
        slug,
        description,
        updated_at: new Date().toISOString(),
      };
      return { cat: store.categories[idx] };
    });

    if ('notFound' in result) return res.status(404).json({ ok: false, error: 'Category not found.' });
    if ('conflict' in result) return res.status(409).json({ ok: false, error: result.conflict });
    res.json({ ok: true, category: result.cat });
  });

  app.delete('/api/admin/categories/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const cfg = getSupabaseConfig();
    const r = await fetchWithTimeout(
      `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(WEBSITE_ID)}&select=id`,
      { headers: buildAdminRestHeaders(cfg, req.blogAdmin!) }
    );
    const postRows = r.ok ? ((await r.json()) as Array<{ id: string }>) : [];
    const activePostIds = new Set(postRows.map((p) => p.id));

    const result = await mutateCmsStore((store) => {
      const inUse = Object.entries(store.postExtras).some(
        ([pid, ex]) => activePostIds.has(pid) && ex.category_id === id
      );
      if (inUse) {
        return { blocked: 'Cannot delete a category while existing blog posts are assigned to it.' };
      }
      const before = store.categories.length;
      store.categories = store.categories.filter((c) => c.id !== id);
      if (store.categories.length === before) return { notFound: true };
      return { ok: true };
    });

    if ('blocked' in result) return res.status(400).json({ ok: false, error: result.blocked });
    if ('notFound' in result) return res.status(404).json({ ok: false, error: 'Category not found.' });
    res.json({ ok: true });
  });

  // Authors CRUD
  app.get('/api/admin/authors', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const store = await readCmsStore();
    const cfg = getSupabaseConfig();
    const r = await fetchWithTimeout(
      `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(WEBSITE_ID)}&select=id`,
      { headers: buildAdminRestHeaders(cfg, req.blogAdmin!) }
    ).catch(() => null);
    const postRows = r && r.ok ? ((await r.json()) as Array<{ id: string }>) : [];
    const activePostIds = new Set(postRows.map((p) => p.id));

    const authors = store.authors.map((a) => ({
      ...a,
      postCount: Object.entries(store.postExtras).filter(
        ([pid, ex]) => activePostIds.has(pid) && ex.author_id === a.id
      ).length,
    }));
    res.json({ ok: true, authors });
  });

  app.post('/api/admin/authors', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid payload.' });
    const name = sanitizeText(req.body.name, 80);
    const role = sanitizeText(req.body.role, 100) || 'Editorial Contributor';
    const rawAvatar = typeof req.body.avatar_url === 'string' ? req.body.avatar_url.trim() : '';
    const avatar_url = rawAvatar && isSafeBlogImageUrl(rawAvatar) ? rawAvatar : '';
    const bio = sanitizeText(req.body.bio, 400);
    if (name.length < 2) return res.status(400).json({ ok: false, error: 'Author name is required.' });

    const author = await mutateCmsStore((store) => {
      const now = new Date().toISOString();
      const created: CmsAuthor = {
        id: `auth-${crypto.randomBytes(5).toString('hex')}`,
        website_id: WEBSITE_ID,
        name,
        role,
        avatar_url,
        bio,
        created_at: now,
        updated_at: now,
      };
      store.authors.push(created);
      return created;
    });

    res.status(201).json({ ok: true, author });
  });

  app.put('/api/admin/authors/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid payload.' });
    const name = sanitizeText(req.body.name, 80);
    const role = sanitizeText(req.body.role, 100) || 'Editorial Contributor';
    const rawAvatar = typeof req.body.avatar_url === 'string' ? req.body.avatar_url.trim() : '';
    const avatar_url = rawAvatar && isSafeBlogImageUrl(rawAvatar) ? rawAvatar : '';
    const bio = sanitizeText(req.body.bio, 400);
    if (name.length < 2) return res.status(400).json({ ok: false, error: 'Author name is required.' });

    const author = await mutateCmsStore((store) => {
      const idx = store.authors.findIndex((a) => a.id === id);
      if (idx === -1) return null;
      store.authors[idx] = {
        ...store.authors[idx],
        name,
        role,
        avatar_url,
        bio,
        updated_at: new Date().toISOString(),
      };
      return store.authors[idx];
    });
    if (!author) return res.status(404).json({ ok: false, error: 'Author not found.' });
    res.json({ ok: true, author });
  });

  app.delete('/api/admin/authors/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const cfg = getSupabaseConfig();
    const r = await fetchWithTimeout(
      `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(WEBSITE_ID)}&select=id`,
      { headers: buildAdminRestHeaders(cfg, req.blogAdmin!) }
    );
    const postRows = r.ok ? ((await r.json()) as Array<{ id: string }>) : [];
    const activePostIds = new Set(postRows.map((p) => p.id));

    const result = await mutateCmsStore((store) => {
      const inUse = Object.entries(store.postExtras).some(
        ([pid, ex]) => activePostIds.has(pid) && ex.author_id === id
      );
      if (inUse) {
        return { blocked: 'Cannot delete author with existing blog associations. Reassign posts first.' };
      }
      const before = store.authors.length;
      store.authors = store.authors.filter((a) => a.id !== id);
      if (store.authors.length === before) return { notFound: true };
      return { ok: true };
    });

    if ('blocked' in result) return res.status(400).json({ ok: false, error: result.blocked });
    if ('notFound' in result) return res.status(404).json({ ok: false, error: 'Author not found.' });
    res.json({ ok: true });
  });

  // CMS Settings & SQL Migration Reader
  app.get('/api/admin/settings', requireBlogAdmin, async (_req: AuthedRequest, res: Response) => {
    const [store, diagnostics] = await Promise.all([
      readCmsStore(),
      getAdminDatabaseDiagnostics(1),
    ]);
    res.json({ ok: true, settings: store.settings, diagnostics });
  });

  app.put('/api/admin/settings', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid settings.' });
    const updated = await mutateCmsStore((store) => {
      store.settings = {
        website_id: WEBSITE_ID,
        default_cta_enabled: req.body.default_cta_enabled !== false,
        default_cta_title:
          sanitizeText(req.body.default_cta_title, 160) || store.settings.default_cta_title,
        default_cta_subtitle:
          sanitizeText(req.body.default_cta_subtitle, 240) || store.settings.default_cta_subtitle,
        default_cta_button_text:
          sanitizeText(req.body.default_cta_button_text, 40) || 'Apply Now',
        default_cta_course: sanitizeText(req.body.default_cta_course, 60),
        default_robots:
          req.body.default_robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
        updated_at: new Date().toISOString(),
      };
      return store.settings;
    });
    res.json({ ok: true, settings: updated });
  });

  app.get('/api/admin/sql-migration', requireBlogAdmin, (_req: AuthedRequest, res: Response) => {
    const sqlPath = path.resolve(__dirname, 'supabase', 'migrations', '001_cms_and_leads_upgrade.sql');
    const sql = fs.existsSync(sqlPath) ? fs.readFileSync(sqlPath, 'utf8') : '';
    res.json({ ok: true, sql });
  });

  // Admin Dashboard Live Metrics (100% real DB records)
  app.get('/api/admin/dashboard', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    await promoteDueScheduledPosts();
    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    const sbHeaders = buildAdminRestHeaders(cfg, admin);

    try {
      const [blogsRes, leadsRes, store] = await Promise.all([
        fetchWithTimeout(
          `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
            WEBSITE_ID
          )}&order=updated_at.desc&select=*`,
          { headers: sbHeaders }
        ),
        fetchWithTimeout(`${cfg.restUrl}/leads?order=created_at.desc&select=*`, {
          headers: sbHeaders,
        }),
        readCmsStore(),
      ]);

      const rawBlogs = blogsRes.ok ? ((await blogsRes.json()) as BlogPostRow[]) : [];
      const enrichedBlogs = Array.isArray(rawBlogs)
        ? rawBlogs.filter((b) => b.website_id === WEBSITE_ID).map((b) => enrichPostRow(b, store))
        : [];

      const rawLeads = leadsRes.ok ? ((await leadsRes.json()) as RawSupabaseLeadRow[]) : [];
      if (!leadsRes.ok) {
        console.warn(`Admin dashboard leads read returned HTTP ${leadsRes.status}`);
      }
      const parsedLeads = Array.isArray(rawLeads) ? rawLeads.map(parseLeadAttribution) : [];
      const publishedCount = enrichedBlogs.filter((b) => b.status === 'published').length;
      if (blogsRes.ok) {
        syncPublishedPostsMirror(enrichedBlogs, { replaceAll: true });
      }
      const baseDiagnostics = await getAdminDatabaseDiagnostics(publishedCount);
      const diagnostics = {
        ...baseDiagnostics,
        leadsReadOk: leadsRes.ok,
      };

      res.json({
        ok: true,
        diagnostics,
        stats: {
          totalBlogs: enrichedBlogs.length,
          publishedBlogs: publishedCount,
          draftBlogs: enrichedBlogs.filter((b) => b.status === 'draft').length,
          pendingBlogs: enrichedBlogs.filter((b) => b.status === 'pending').length,
          scheduledBlogs: enrichedBlogs.filter((b) => b.status === 'scheduled').length,
          totalCategories: store.categories.length,
          totalAuthors: store.authors.length,
          totalLeads: parsedLeads.length,
        },
        recentBlogs: enrichedBlogs.slice(0, 5),
        recentLeads: parsedLeads.slice(0, 6),
      });
    } catch {
      res.status(502).json({ ok: false, error: 'Could not compute dashboard statistics.' });
    }
  });

  // Public Blog Read Endpoints (ONLY published posts for website_id = 'amity')
  app.get('/api/blogs', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const posts = await fetchPublishedAmityPosts();
    res.json({
      ok: true,
      websiteId: WEBSITE_ID,
      posts,
    });
  });

  app.get('/api/blogs/:slug', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const requestedSlug = slugify(String(req.params.slug || ''));
    const posts = await fetchPublishedAmityPosts();
    const match = posts.find((p) => p.slug === requestedSlug);
    if (match) {
      return res.json({ ok: true, post: match });
    }
    const store = await readCmsStore();
    const redirectTarget = store.slugRedirects[requestedSlug];
    if (redirectTarget && posts.some((p) => p.slug === redirectTarget)) {
      return res.json({ ok: false, redirectTo: `/blogs/${redirectTarget}/` });
    }
    return res.status(404).json({ ok: false, error: 'Published blog post not found.' });
  });

  // Admin Blog Read Endpoint
  app.get('/api/admin/blogs', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    await promoteDueScheduledPosts();
    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    const sbHeaders = buildAdminRestHeaders(cfg, admin);

    if (
      typeof req.query.website_id === 'string' &&
      req.query.website_id.trim().toLowerCase() !== WEBSITE_ID
    ) {
      return res.status(403).json({
        ok: false,
        error: `Cross-website access denied: only '${WEBSITE_ID}' is permitted here.`,
      });
    }

    try {
      const endpoint = `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
        WEBSITE_ID
      )}&order=updated_at.desc&select=*`;

      const [sbRes, store] = await Promise.all([
        fetchWithTimeout(endpoint, { headers: sbHeaders }),
        readCmsStore(),
      ]);
      if (!sbRes.ok) {
        return res.status(502).json({ ok: false, error: 'Failed to load blog posts from Supabase.' });
      }
      const rows = (await sbRes.json()) as BlogPostRow[];
      const enriched = Array.isArray(rows)
        ? rows.filter((r) => r.website_id === WEBSITE_ID).map((r) => enrichPostRow(r, store))
        : [];
      syncPublishedPostsMirror(enriched, { replaceAll: true });
      const publishedCount = enriched.filter((b) => b.status === 'published').length;
      const diagnostics = await getAdminDatabaseDiagnostics(publishedCount);
      return res.json({
        ok: true,
        websiteId: WEBSITE_ID,
        posts: enriched,
        diagnostics,
      });
    } catch {
      return res.status(502).json({ ok: false, error: 'Could not query Supabase.' });
    }
  });

  // Create Blog Post
  app.post('/api/blogs', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const origin = resolveOrigin(req);
    const validated = validateBlogMutation(req.body, origin);
    if (validated.forbiddenWebsite) {
      return res.status(403).json({
        ok: false,
        error: `Cross-website write denied: only website_id '${WEBSITE_ID}' is allowed.`,
      });
    }
    if (!validated.valid || !validated.data) {
      return res.status(400).json({
        ok: false,
        error: 'Please fix the highlighted fields.',
        errors: validated.errors,
      });
    }

    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    const sbHeaders = buildAdminRestHeaders(cfg, admin);
    const payload = validated.data;

    try {
      const slugCheck = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&slug=eq.${encodeURIComponent(payload.slug)}&select=id`,
        { headers: sbHeaders }
      );
      let finalSlug = payload.slug;
      if (slugCheck.ok) {
        const matches = (await slugCheck.json()) as Array<{ id: string }>;
        if (Array.isArray(matches) && matches.length > 0) {
          finalSlug = `${payload.slug}-${crypto.randomBytes(2).toString('hex')}`;
        }
      }

      const nowIso = new Date().toISOString();
      const canonical =
        payload.canonical_url.includes(`/blogs/${payload.slug}`)
          ? origin
            ? `${origin}/blogs/${finalSlug}/`
            : `/blogs/${finalSlug}/`
          : payload.canonical_url;

      const coreInsertPayload: Record<string, unknown> = {
        website_id: WEBSITE_ID,
        title: payload.title,
        slug: finalSlug,
        excerpt: payload.excerpt,
        content: payload.content,
        featured_image_url: payload.featured_image_url,
        meta_title: payload.meta_title,
        meta_description: payload.meta_description,
        focus_keyword: payload.focus_keyword,
        canonical_url: canonical,
        status: payload.dbStatus,
        created_by: admin.id,
        published_at: payload.dbStatus === 'published' ? nowIso : null,
        updated_at: nowIso,
      };
      const postCols = await getTableColumns('blog_posts');
      const fullInsertPayload: Record<string, unknown> = { ...coreInsertPayload };
      if (postCols.has('category_id')) fullInsertPayload.category_id = payload.extras.category_id || null;
      if (postCols.has('author_id')) fullInsertPayload.author_id = payload.extras.author_id || null;
      if (postCols.has('tags')) fullInsertPayload.tags = payload.extras.tags || [];
      if (postCols.has('faqs')) fullInsertPayload.faqs = payload.extras.faqs || [];
      if (postCols.has('featured_image_alt')) {
        fullInsertPayload.featured_image_alt = payload.extras.featured_image_alt || null;
      }
      if (postCols.has('featured_image_title')) {
        fullInsertPayload.featured_image_title = payload.extras.featured_image_title || null;
      }
      if (postCols.has('primary_keyword')) {
        fullInsertPayload.primary_keyword = payload.extras.primary_keyword || null;
      }
      if (postCols.has('robots')) fullInsertPayload.robots = payload.extras.robots || 'index, follow';
      if (postCols.has('og_title')) fullInsertPayload.og_title = payload.extras.og_title || null;
      if (postCols.has('og_description')) {
        fullInsertPayload.og_description = payload.extras.og_description || null;
      }
      if (postCols.has('og_image')) fullInsertPayload.og_image = payload.extras.og_image || null;
      if (postCols.has('scheduled_at')) {
        fullInsertPayload.scheduled_at = payload.extras.scheduled_at || null;
      }
      if (postCols.has('cta_enabled')) {
        fullInsertPayload.cta_enabled = payload.extras.cta_enabled ?? true;
      }
      if (postCols.has('cta_title')) fullInsertPayload.cta_title = payload.extras.cta_title || null;
      if (postCols.has('cta_button_text')) {
        fullInsertPayload.cta_button_text = payload.extras.cta_button_text || null;
      }
      if (postCols.has('cta_course')) fullInsertPayload.cta_course = payload.extras.cta_course || null;

      let sbRes = await fetchWithTimeout(`${cfg.restUrl}/blog_posts`, {
        method: 'POST',
        headers: {
          ...sbHeaders,
          Prefer: 'return=representation',
        },
        body: JSON.stringify(fullInsertPayload),
      });

      if (sbRes.status === 400 && Object.keys(fullInsertPayload).length > Object.keys(coreInsertPayload).length) {
        cachedPostColumns = null;
        sbRes = await fetchWithTimeout(`${cfg.restUrl}/blog_posts`, {
          method: 'POST',
          headers: {
            ...sbHeaders,
            Prefer: 'return=representation',
          },
          body: JSON.stringify(coreInsertPayload),
        });
      }

      if (!sbRes.ok) {
        const errText = await sbRes.text();
        console.error(`Supabase blog_posts INSERT failed (${sbRes.status}): ${errText.slice(0, 200)}`);
        return res.status(sbRes.status === 401 || sbRes.status === 403 ? 403 : 502).json({
          ok: false,
          error: 'Could not create blog post in Supabase.',
        });
      }

      const createdRows = (await sbRes.json()) as BlogPostRow[];
      const created = createdRows[0];

      let store = createDefaultCmsStore();
      try {
        store = await mutateCmsStore((s) => {
          s.postExtras[created.id] = payload.extras;
          return s;
        });
      } catch {
        store = await readCmsStore();
        store.postExtras[created.id] = payload.extras;
      }

      const enrichedPost = enrichPostRow(created, store);
      syncPublishedPostsMirror([enrichedPost]);
      return res.status(201).json({ ok: true, post: enrichedPost });
    } catch {
      return res.status(502).json({ ok: false, error: 'Database request failed.' });
    }
  });

  // Duplicate Blog Post as Draft
  app.post(
    '/api/blogs/:id/duplicate',
    checkSameOrigin,
    requireBlogAdmin,
    async (req: AuthedRequest, res: Response) => {
      const id = sanitizeText(req.params.id, 64);
      if (!isUuid(id)) return res.status(400).json({ ok: false, error: 'Invalid blog ID.' });
      const cfg = getSupabaseConfig();
      const admin = req.blogAdmin!;
      const sbHeaders = buildAdminRestHeaders(cfg, admin);

      const existingRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?id=eq.${encodeURIComponent(id)}&website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&select=*`,
        { headers: sbHeaders }
      );
      const rows = existingRes.ok ? ((await existingRes.json()) as BlogPostRow[]) : [];
      if (!rows.length) return res.status(404).json({ ok: false, error: 'Blog post not found.' });

      const orig = rows[0];
      const newSlug = `${orig.slug}-copy-${crypto.randomBytes(2).toString('hex')}`;
      const nowIso = new Date().toISOString();

      const createRes = await fetchWithTimeout(`${cfg.restUrl}/blog_posts`, {
        method: 'POST',
        headers: {
          ...sbHeaders,
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          website_id: WEBSITE_ID,
          title: `${orig.title} (Copy)`,
          slug: newSlug,
          excerpt: orig.excerpt,
          content: orig.content,
          featured_image_url: orig.featured_image_url,
          meta_title: orig.meta_title,
          meta_description: orig.meta_description,
          focus_keyword: orig.focus_keyword,
          canonical_url: `/blogs/${newSlug}/`,
          status: 'draft',
          created_by: admin.id,
          published_at: null,
          updated_at: nowIso,
        }),
      });
      if (!createRes.ok) {
        return res.status(502).json({ ok: false, error: 'Could not duplicate blog post.' });
      }
      const duplicatedRows = (await createRes.json()) as BlogPostRow[];
      const dup = duplicatedRows[0];

      const store = await mutateCmsStore((s) => {
        const origExtras = s.postExtras[orig.id] || {};
        s.postExtras[dup.id] = {
          ...origExtras,
          workflowStatus: 'draft',
          scheduled_at: null,
          old_slugs: [],
        };
        return s;
      });

      res.status(201).json({ ok: true, post: enrichPostRow(dup, store) });
    }
  );

  // Update / Publish / Schedule / Unpublish Blog Post
  app.put('/api/blogs/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      return res.status(400).json({ ok: false, error: 'Invalid blog post ID.' });
    }

    const origin = resolveOrigin(req);
    const validated = validateBlogMutation(req.body, origin);
    if (validated.forbiddenWebsite) {
      return res.status(403).json({
        ok: false,
        error: `Cross-website update denied: only website_id '${WEBSITE_ID}' is allowed.`,
      });
    }
    if (!validated.valid || !validated.data) {
      return res.status(400).json({
        ok: false,
        error: 'Please fix the highlighted fields.',
        errors: validated.errors,
      });
    }

    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    const sbHeaders = buildAdminRestHeaders(cfg, admin);
    const payload = validated.data;

    try {
      const existingRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?id=eq.${encodeURIComponent(id)}&website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&select=*`,
        { headers: sbHeaders }
      );
      if (!existingRes.ok) {
        return res.status(502).json({ ok: false, error: 'Failed to look up blog post.' });
      }
      const existingRows = (await existingRes.json()) as BlogPostRow[];
      if (!Array.isArray(existingRows) || existingRows.length === 0) {
        return res.status(404).json({
          ok: false,
          error: `Blog post not found in ${UNIVERSITY_NAME} (${WEBSITE_ID}).`,
        });
      }
      const existing = existingRows[0];

      const slugCheck = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&slug=eq.${encodeURIComponent(payload.slug)}&id=neq.${encodeURIComponent(id)}&select=id`,
        { headers: sbHeaders }
      );
      let finalSlug = payload.slug;
      if (slugCheck.ok) {
        const matches = (await slugCheck.json()) as Array<{ id: string }>;
        if (Array.isArray(matches) && matches.length > 0) {
          finalSlug = `${payload.slug}-${crypto.randomBytes(2).toString('hex')}`;
        }
      }

      const nowIso = new Date().toISOString();
      const publishedAt =
        payload.dbStatus === 'published' ? existing.published_at || nowIso : null;
      const nextCanonical =
        existing.slug !== finalSlug &&
        (!payload.canonical_url || payload.canonical_url.includes(`/blogs/${existing.slug}`))
          ? origin
            ? `${origin}/blogs/${finalSlug}/`
            : `/blogs/${finalSlug}/`
          : payload.canonical_url;

      const corePatchPayload: Record<string, unknown> = {
        title: payload.title,
        slug: finalSlug,
        excerpt: payload.excerpt,
        content: payload.content,
        featured_image_url: payload.featured_image_url,
        meta_title: payload.meta_title,
        meta_description: payload.meta_description,
        focus_keyword: payload.focus_keyword,
        canonical_url: nextCanonical,
        status: payload.dbStatus,
        published_at: publishedAt,
        updated_at: nowIso,
      };
      const postCols = await getTableColumns('blog_posts');
      const fullPatchPayload: Record<string, unknown> = { ...corePatchPayload };
      if (postCols.has('category_id')) fullPatchPayload.category_id = payload.extras.category_id || null;
      if (postCols.has('author_id')) fullPatchPayload.author_id = payload.extras.author_id || null;
      if (postCols.has('tags')) fullPatchPayload.tags = payload.extras.tags || [];
      if (postCols.has('faqs')) fullPatchPayload.faqs = payload.extras.faqs || [];
      if (postCols.has('featured_image_alt')) {
        fullPatchPayload.featured_image_alt = payload.extras.featured_image_alt || null;
      }
      if (postCols.has('featured_image_title')) {
        fullPatchPayload.featured_image_title = payload.extras.featured_image_title || null;
      }
      if (postCols.has('primary_keyword')) {
        fullPatchPayload.primary_keyword = payload.extras.primary_keyword || null;
      }
      if (postCols.has('robots')) fullPatchPayload.robots = payload.extras.robots || 'index, follow';
      if (postCols.has('og_title')) fullPatchPayload.og_title = payload.extras.og_title || null;
      if (postCols.has('og_description')) {
        fullPatchPayload.og_description = payload.extras.og_description || null;
      }
      if (postCols.has('og_image')) fullPatchPayload.og_image = payload.extras.og_image || null;
      if (postCols.has('scheduled_at')) {
        fullPatchPayload.scheduled_at = payload.extras.scheduled_at || null;
      }
      if (postCols.has('cta_enabled')) {
        fullPatchPayload.cta_enabled = payload.extras.cta_enabled ?? true;
      }
      if (postCols.has('cta_title')) fullPatchPayload.cta_title = payload.extras.cta_title || null;
      if (postCols.has('cta_button_text')) {
        fullPatchPayload.cta_button_text = payload.extras.cta_button_text || null;
      }
      if (postCols.has('cta_course')) fullPatchPayload.cta_course = payload.extras.cta_course || null;

      const patchEndpoint = `${cfg.restUrl}/blog_posts?id=eq.${encodeURIComponent(id)}&website_id=eq.${encodeURIComponent(
        WEBSITE_ID
      )}`;

      let sbRes = await fetchWithTimeout(patchEndpoint, {
        method: 'PATCH',
        headers: {
          ...sbHeaders,
          Prefer: 'return=representation',
        },
        body: JSON.stringify(fullPatchPayload),
      });

      if (sbRes.status === 400 && Object.keys(fullPatchPayload).length > Object.keys(corePatchPayload).length) {
        cachedPostColumns = null;
        sbRes = await fetchWithTimeout(patchEndpoint, {
          method: 'PATCH',
          headers: {
            ...sbHeaders,
            Prefer: 'return=representation',
          },
          body: JSON.stringify(corePatchPayload),
        });
      }

      if (!sbRes.ok) {
        return res.status(sbRes.status === 401 || sbRes.status === 403 ? 403 : 502).json({
          ok: false,
          error: 'Could not update blog post in Supabase.',
        });
      }

      const updatedRows = (await sbRes.json()) as BlogPostRow[];
      if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
        return res.status(404).json({ ok: false, error: 'Blog post not found.' });
      }
      const updated = updatedRows[0];

      // Record redirect whenever a published post's slug changes
      let store = createDefaultCmsStore();
      try {
        store = await mutateCmsStore((s) => {
          const prevExtras = s.postExtras[id] || {};
          const oldSlugs = new Set(prevExtras.old_slugs || []);
          if (existing.status === 'published' && existing.slug !== finalSlug) {
            oldSlugs.add(existing.slug);
            s.slugRedirects[existing.slug] = finalSlug;
          }
          delete s.slugRedirects[finalSlug];
          s.postExtras[id] = {
            ...payload.extras,
            old_slugs: Array.from(oldSlugs),
          };
          return s;
        });
      } catch {
        store = await readCmsStore();
        store.postExtras[id] = payload.extras;
      }

      const enrichedUpdated = enrichPostRow(updated, store);
      syncPublishedPostsMirror([enrichedUpdated]);
      return res.json({ ok: true, post: enrichedUpdated });
    } catch {
      return res.status(502).json({ ok: false, error: 'Database update failed.' });
    }
  });

  // Delete Blog Post
  app.delete('/api/blogs/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      return res.status(400).json({ ok: false, error: 'Invalid blog post ID.' });
    }

    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    const sbHeaders = buildAdminRestHeaders(cfg, admin);

    try {
      const sbRes = await fetchWithTimeout(
        `${cfg.restUrl}/blog_posts?id=eq.${encodeURIComponent(id)}&website_id=eq.${encodeURIComponent(
          WEBSITE_ID
        )}&select=id,slug`,
        {
          method: 'DELETE',
          headers: {
            ...sbHeaders,
            Prefer: 'return=representation',
          },
        }
      );

      if (!sbRes.ok) {
        return res.status(sbRes.status === 401 || sbRes.status === 403 ? 403 : 502).json({
          ok: false,
          error: 'Could not delete blog post.',
        });
      }

      const deleted = (await sbRes.json()) as Array<{ id: string; slug: string }>;
      if (!Array.isArray(deleted) || deleted.length === 0) {
        return res.status(404).json({
          ok: false,
          error: `Blog post not found in ${UNIVERSITY_NAME} (${WEBSITE_ID}).`,
        });
      }

      await mutateCmsStore((s) => {
        delete s.postExtras[id];
      });
      syncPublishedPostsMirror([], { removeIds: [id] });

      return res.json({ ok: true, deletedId: deleted[0].id });
    } catch {
      return res.status(502).json({ ok: false, error: 'Database delete failed.' });
    }
  });

  // Optional external cron endpoint for scheduled publishing
  app.post('/api/cron/publish-scheduled', async (req: Request, res: Response) => {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = req.get('authorization') || '';
    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      const promoted = await promoteDueScheduledPosts();
      return res.json({ ok: true, promoted });
    }
    if (authHeader.startsWith('Bearer ')) {
      const admin = await verifyMasterOrWebsiteAdmin(authHeader.slice(7).trim());
      if (admin) {
        const promoted = await promoteDueScheduledPosts();
        return res.json({ ok: true, promoted });
      }
    }
    return res.status(401).json({ ok: false, error: 'Unauthorized scheduler call.' });
  });

  // ADMIN LEADS MANAGEMENT (Centralized Supabase public.leads)
  app.get('/api/admin/leads', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getSupabaseConfig();
    const admin = req.blogAdmin!;
    if (!cfg.restUrl || (!cfg.secretKey && !cfg.publishableKey)) {
      return res.status(503).json({ ok: false, error: 'Supabase credentials missing.' });
    }

    const rawTableName = process.env.SUPABASE_TABLE_NAME?.trim() || 'leads';
    const tableName = /^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(rawTableName) ? rawTableName : 'leads';

    try {
      const sbRes = await fetchWithTimeout(`${cfg.restUrl}/${tableName}?order=created_at.desc&select=*`, {
        headers: buildAdminRestHeaders(cfg, admin),
      });
      if (!sbRes.ok) {
        return res.status(502).json({ ok: false, error: 'Failed to retrieve leads from Supabase.' });
      }
      const rows = (await sbRes.json()) as RawSupabaseLeadRow[];
      const allLeads = Array.isArray(rows) ? rows.map(parseLeadAttribution) : [];

      const universities = Array.from(new Set(allLeads.map((l) => l.university_name).filter(Boolean)));
      const courses = Array.from(new Set(allLeads.map((l) => l.course).filter(Boolean)));

      const search = sanitizeText(req.query.search, 120).toLowerCase();
      const universityFilter = sanitizeText(req.query.university, 100);
      const courseFilter = sanitizeText(req.query.course, 100);
      const sourceTypeFilter = sanitizeText(req.query.sourceType, 50);
      const dateFrom = sanitizeText(req.query.dateFrom, 20);
      const dateTo = sanitizeText(req.query.dateTo, 20);

      const filtered = allLeads.filter((l) => {
        if (universityFilter && universityFilter !== 'all' && l.university_name !== universityFilter) {
          return false;
        }
        if (courseFilter && courseFilter !== 'all' && l.course !== courseFilter) {
          return false;
        }
        if (sourceTypeFilter && sourceTypeFilter !== 'all' && l.source_type !== sourceTypeFilter) {
          return false;
        }
        if (dateFrom && l.created_at < `${dateFrom}T00:00:00`) {
          return false;
        }
        if (dateTo && l.created_at > `${dateTo}T23:59:59.999Z`) {
          return false;
        }
        if (search) {
          const hay = `${l.student_name} ${l.phone} ${l.email} ${l.course} ${l.university_name} ${l.source_blog_title} ${l.city}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
      const paged = filtered.slice((page - 1) * limit, page * limit);

      return res.json({
        ok: true,
        total: filtered.length,
        leads: paged,
        universities,
        courses,
      });
    } catch {
      return res.status(502).json({ ok: false, error: 'Database query failed.' });
    }
  });

  app.patch('/api/admin/leads/:id', checkSameOrigin, requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) return res.status(400).json({ ok: false, error: 'Invalid lead ID.' });
    if (!isPlainObject(req.body)) return res.status(400).json({ ok: false, error: 'Invalid payload.' });

    const nextStatus = sanitizeText(req.body.crm_status, 30).toLowerCase();
    if (!ALLOWED_CRM_STATUSES.has(nextStatus)) {
      return res.status(400).json({ ok: false, error: 'Invalid lead status.' });
    }

    const cfg = getSupabaseConfig();
    const rawTableName = process.env.SUPABASE_TABLE_NAME?.trim() || 'leads';
    const tableName = /^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(rawTableName) ? rawTableName : 'leads';

    const r = await fetchWithTimeout(`${cfg.restUrl}/${tableName}?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: buildAdminRestHeaders(cfg, req.blogAdmin!),
      body: JSON.stringify({ crm_status: nextStatus }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'Could not update lead status.' });
    res.json({ ok: true, crm_status: nextStatus });
  });

  app.get('/api/admin/leads/export', requireBlogAdmin, async (req: AuthedRequest, res: Response) => {
    const cfg = getSupabaseConfig();
    const rawTableName = process.env.SUPABASE_TABLE_NAME?.trim() || 'leads';
    const tableName = /^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(rawTableName) ? rawTableName : 'leads';

    const sbRes = await fetchWithTimeout(`${cfg.restUrl}/${tableName}?order=created_at.desc&select=*`, {
      headers: buildAdminRestHeaders(cfg, req.blogAdmin!),
    });
    if (!sbRes.ok) return res.status(502).json({ ok: false, error: 'Export query failed.' });

    const rows = (await sbRes.json()) as RawSupabaseLeadRow[];
    const allLeads = Array.isArray(rows) ? rows.map(parseLeadAttribution) : [];

    const search = sanitizeText(req.query.search, 120).toLowerCase();
    const universityFilter = sanitizeText(req.query.university, 100);
    const courseFilter = sanitizeText(req.query.course, 100);
    const sourceTypeFilter = sanitizeText(req.query.sourceType, 50);
    const dateFrom = sanitizeText(req.query.dateFrom, 20);
    const dateTo = sanitizeText(req.query.dateTo, 20);

    const filtered = allLeads.filter((l) => {
      if (universityFilter && universityFilter !== 'all' && l.university_name !== universityFilter) {
        return false;
      }
      if (courseFilter && courseFilter !== 'all' && l.course !== courseFilter) return false;
      if (sourceTypeFilter && sourceTypeFilter !== 'all' && l.source_type !== sourceTypeFilter) {
        return false;
      }
      if (dateFrom && l.created_at < `${dateFrom}T00:00:00`) return false;
      if (dateTo && l.created_at > `${dateTo}T23:59:59.999Z`) return false;
      if (search) {
        const hay = `${l.student_name} ${l.phone} ${l.email} ${l.course} ${l.university_name} ${l.source_blog_title}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const header = [
      'ID',
      'Student Name',
      'Phone',
      'Email',
      'University',
      'Course',
      'City / State',
      'Source Type',
      'Source Blog Title',
      'Source Blog Slug',
      'Source Page',
      'Source URL',
      'Form Name',
      'Status',
      'Created At',
    ];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...filtered.map((l) =>
        [
          l.id,
          l.student_name,
          l.phone,
          l.email,
          l.university_name,
          l.course,
          l.city,
          l.source_type,
          l.source_blog_title,
          l.source_blog_slug,
          l.source_page,
          l.source_url,
          l.form_name,
          l.crm_status,
          l.created_at,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="supabase-leads-${new Date().toISOString().split('T')[0]}.csv"`
    );
    return res.send(lines.join('\r\n'));
  });

  // CENTRALIZED SUPABASE LEAD SUBMISSION ENDPOINT
  app.post('/api/leads', checkSameOrigin, leadLimiter, async (req: Request, res: Response) => {
    const result = validateAndSanitizeLead(req.body);
    if (result.isBotSpam) {
      return res.status(201).json({ ok: true, leadId: 'SPAM-IGNORED' });
    }
    if (!result.valid || !result.data) {
      return res.status(400).json({
        ok: false,
        error: 'Validation failed',
        errors: result.errors,
      });
    }

    const lead = result.data;
    const leadId = `AM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const receivedAt = new Date().toISOString();

    const defaultFormLabel =
      lead.source === 'faq_expert'
        ? 'FAQ Expert Counselling'
        : lead.source === 'whatsapp_modal'
        ? 'WhatsApp Counselling Modal'
        : lead.source === 'blog_inline_form'
        ? 'Blog Inline Admission Form'
        : lead.source === 'blog_cta'
        ? 'Blog Apply Now CTA'
        : 'Apply Now Modal';

    const formName = lead.formName || defaultFormLabel;
    const courseDisplay = lead.course || 'General Enquiry';

    const messageParts = [
      `University: ${UNIVERSITY_NAME}`,
      `Form: ${formName}`,
      `SourceType: ${lead.sourceType}`,
      lead.sourcePage ? `Page: ${lead.sourcePage}` : null,
      lead.sourceUrl ? `URL: ${lead.sourceUrl}` : null,
      lead.sourceBlogTitle ? `BlogTitle: ${lead.sourceBlogTitle}` : null,
      lead.sourceBlogSlug ? `BlogSlug: ${lead.sourceBlogSlug}` : null,
      lead.state ? `State: ${lead.state}` : null,
      `Ref: ${leadId}`,
    ].filter(Boolean);

    const cfg = getSupabaseConfig();
    const supabaseKey = hasTrueSecretKey(cfg)
      ? cfg.secretKey
      : cfg.publishableKey || cfg.secretKey;
    const rawTableName = process.env.SUPABASE_TABLE_NAME?.trim() || 'leads';
    const tableName = /^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(rawTableName) ? rawTableName : 'leads';

    let persistedToDatabase = false;

    if (cfg.restUrl && supabaseKey) {
      const endpoint = `${cfg.restUrl}/${tableName}`;
      const existingCols = await getTableColumns(tableName);

      const formattedPhone = `+${lead.countryCode} ${lead.phone}`;
      const corePayload: Record<string, unknown> = {
        name: lead.name,
        email: lead.email,
        phone: formattedPhone,
        website_source: UNIVERSITY_NAME,
        city: lead.state || 'Not Specified',
        course: courseDisplay,
        message: messageParts.join(' | '),
      };
      if (!hasTrueSecretKey(cfg)) {
        corePayload.crm_status = 'pending';
      }

      const rowPayload: Record<string, unknown> = { ...corePayload };

      // Populate dedicated tracking columns cleanly whenever present in Supabase public.leads
      if (existingCols.has('student_name')) rowPayload.student_name = lead.name;
      if (existingCols.has('mobile')) rowPayload.mobile = formattedPhone;
      if (existingCols.has('university_name')) rowPayload.university_name = UNIVERSITY_NAME;
      if (existingCols.has('university_slug')) rowPayload.university_slug = WEBSITE_ID;
      if (existingCols.has('source_type')) rowPayload.source_type = lead.sourceType;
      if (existingCols.has('source_page')) rowPayload.source_page = lead.sourcePage;
      if (existingCols.has('source_url')) rowPayload.source_url = lead.sourceUrl;
      if (existingCols.has('source_blog_title')) {
        rowPayload.source_blog_title = lead.sourceBlogTitle || null;
      }
      if (existingCols.has('source_blog_slug')) {
        rowPayload.source_blog_slug = lead.sourceBlogSlug || null;
      }
      if (existingCols.has('form_name')) rowPayload.form_name = formName;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      try {
        let sbResponse = await fetch(endpoint, {
          method: 'POST',
          headers: {
            ...buildSupabaseHeaders(supabaseKey),
            Prefer: 'return=minimal',
          },
          body: JSON.stringify(rowPayload),
          signal: controller.signal,
        });

        // Retry once with core schema columns if PostgREST rejects a stale optional column
        if (sbResponse.status === 400 && Object.keys(rowPayload).length > Object.keys(corePayload).length) {
          if (tableName === 'leads') cachedLeadsColumns = null;
          sbResponse = await fetch(endpoint, {
            method: 'POST',
            headers: {
              ...buildSupabaseHeaders(supabaseKey),
              Prefer: 'return=minimal',
            },
            body: JSON.stringify(corePayload),
            signal: controller.signal,
          });
        }

        clearTimeout(timeout);

        if (!sbResponse.ok) {
          const errDetail = (await sbResponse.text().catch(() => '')).slice(0, 240);
          console.error(`Supabase lead insert failed (${sbResponse.status}): ${errDetail}`);
          const isRlsDenied = sbResponse.status === 401 || sbResponse.status === 403;
          return res.status(502).json({
            ok: false,
            error: isRlsDenied
              ? 'Could not save your enquiry right now due to database permission settings. Please contact us via WhatsApp.'
              : 'Could not save your enquiry right now. Please try again or contact via WhatsApp.',
          });
        }

        persistedToDatabase = true;
      } catch {
        clearTimeout(timeout);
        console.error('Supabase lead insert request failed');
        return res.status(502).json({
          ok: false,
          error: 'Database connection timed out. Please try again or contact via WhatsApp.',
        });
      }
    }

    return res.status(201).json({
      ok: true,
      leadId,
      university: UNIVERSITY_NAME,
      receivedAt,
      persistedToDatabase,
    });
  });

  // Dynamic Domain-Aware Technical SEO Endpoints
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveOrigin(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Allow: /blogs/',
        'Disallow: /api/',
        'Disallow: /admin/',
        '',
        `Sitemap: ${origin ? `${origin}/sitemap.xml` : '/sitemap.xml'}`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = resolveOrigin(req);
    const baseUrl = origin || '';
    const today = new Date().toISOString().split('T')[0];
    const [publishedPosts, store] = await Promise.all([fetchPublishedAmityPosts(), readCmsStore()]);

    const indexablePosts = publishedPosts.filter((p) => !p.robots.includes('noindex'));

    const categoryUrlsXml = store.categories
      .map(
        (cat) => `  <url>
    <loc>${escapeXml(`${baseUrl}/blogs/category/${cat.slug}/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
      )
      .join('\n');

    const blogUrlsXml = indexablePosts
      .map((post) => {
        const lastMod = (post.updated_at || post.published_at || today).split('T')[0];
        return `  <url>
    <loc>${escapeXml(`${baseUrl}/blogs/${post.slug}/`)}</loc>
    <lastmod>${escapeXml(lastMod)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      })
      .join('\n');

    const programSlugs = [
      'mba',
      'bba',
      'mca',
      'bca',
      'bcom',
      'mcom',
      'ba',
      'msc',
      'ma',
      'mba-exec',
      'bba-mba',
      'bca-mca',
      'bcom-mba',
    ];
    const programUrlsXml = programSlugs
      .map(
        (slug) => `  <url>
    <loc>${escapeXml(`${baseUrl}/programs/${slug}/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
      )
      .join('\n');

    const officialStaticUrlsXml = ['career-services', 'scholarships', 'about-us', 'contact-us']
      .map(
        (slug) => `  <url>
    <loc>${escapeXml(`${baseUrl}/${slug}/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`
      )
      .join('\n');

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeXml(`${baseUrl}/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${escapeXml(`${baseUrl}/programs/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
${programUrlsXml}
${officialStaticUrlsXml}
  <url>
    <loc>${escapeXml(`${baseUrl}/blogs/`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
${categoryUrlsXml}
${blogUrlsXml}
</urlset>`
    );
  });

  app.get('/rss.xml', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = resolveOrigin(req);
    const baseUrl = origin || '';
    const publishedPosts = await fetchPublishedAmityPosts();

    const itemsXml = publishedPosts
      .map((post) => {
        const postUrl = `${baseUrl}/blogs/${post.slug}/`;
        const pubDate = new Date(post.published_at || post.created_at || Date.now()).toUTCString();
        const rssDesc =
          stripHtmlPlain(post.meta_description) ||
          stripHtmlPlain(post.excerpt) ||
          stripHtmlPlain(post.content).slice(0, 160);
        return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(rssDesc)}</description>
    </item>`;
      })
      .join('\n');

    res.type('application/rss+xml; charset=utf-8').send(
      `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(UNIVERSITY_NAME)} - Official Blog &amp; Career Insights</title>
    <link>${escapeXml(`${baseUrl}/blogs/`)}</link>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>UGC-entitled online degree guides, career pathways, and admission updates from ${escapeXml(
      UNIVERSITY_NAME
    )}.</description>
    <language>en-in</language>
${itemsXml}
  </channel>
</rss>`
    );
  });

  // Helper to resolve blog SSR & redirects for /blogs/:slug and /blog/:slug
  const handleBlogArticleSsr = async (
    req: Request,
    res: Response,
    getHtml: (raw: string) => Promise<string>
  ) => {
    const slug = slugify(String(req.params.slug || ''));
    const [posts, store] = await Promise.all([fetchPublishedAmityPosts(), readCmsStore()]);
    const post = posts.find((b) => b.slug === slug);

    if (!post) {
      const target = store.slugRedirects[slug];
      if (target && posts.some((b) => b.slug === target)) {
        return res.redirect(301, `/blogs/${target}/`);
      }
    }

    const baseHtml = await getHtml(
      fs.readFileSync(
        IS_PRODUCTION
          ? path.resolve(__dirname, 'dist', 'index.html')
          : path.resolve(__dirname, 'index.html'),
        'utf8'
      )
    );

    if (!post) {
      // Unpublished drafts/pending/scheduled or missing articles must return HTTP 404 + noindex, nofollow
      return res
        .status(404)
        .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
        .end(injectNotFoundIntoHtml(baseHtml));
    }

    return res
      .status(200)
      .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
      .end(injectBlogSeoIntoHtml(baseHtml, post, resolveOrigin(req)));
  };

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    const getProdIndexHtml = (): string | null => {
      if (prodIndexHtmlCache !== null) return prodIndexHtmlCache;
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return null;
      prodIndexHtmlCache = fs.readFileSync(indexPath, 'utf8');
      return prodIndexHtmlCache;
    };

    app.use(
      express.static(distDir, {
        maxAge: '7d',
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );

    app.get(['/blogs/:slug', '/blog/:slug'], async (req: Request, res: Response, next: NextFunction) => {
      if (req.params.slug === 'category') return next();
      const prodHtml = getProdIndexHtml();
      if (!prodHtml) return res.status(404).send('Build output not found.');
      return handleBlogArticleSsr(req, res, async () => prodHtml);
    });

    app.get('/admin*', (_req: Request, res: Response) => {
      const html = getProdIndexHtml();
      if (!html) return res.status(404).send('Build output not found.');
      return res
        .status(200)
        .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
        .send(injectAdminNoindexIntoHtml(html));
    });

    app.get('*', (req: Request, res: Response) => {
      const rawHtml = getProdIndexHtml();
      if (!rawHtml) return res.status(404).send('Build output not found.');
      if (/\.[a-z0-9]{1,8}$/i.test(req.path)) {
        return res.status(404).type('text/plain').send('Not Found');
      }
      if (!isKnownPageRoute(req.path)) {
        return res
          .status(404)
          .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
          .send(injectNotFoundIntoHtml(rawHtml));
      }
      const htmlWithCanonical = injectPageCanonicalIntoHtml(
        rawHtml,
        req.path,
        resolveOrigin(req)
      );
      return res
        .status(200)
        .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
        .send(htmlWithCanonical);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(['/blogs/:slug', '/blog/:slug'], async (req: Request, res: Response, next: NextFunction) => {
      if (req.params.slug === 'category') return next();
      try {
        return await handleBlogArticleSsr(req, res, (raw) =>
          vite.transformIndexHtml(req.originalUrl, raw)
        );
      } catch (err) {
        return next(err);
      }
    });

    app.get('/admin*', async (req: Request, res: Response, next: NextFunction) => {
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        return res
          .status(200)
          .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
          .end(injectAdminNoindexIntoHtml(transformed));
      } catch (err) {
        return next(err);
      }
    });

    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      const p = req.path;
      const isViteOrAsset =
        p.startsWith('/@') ||
        p.startsWith('/__') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/api/') ||
        /\.[a-z0-9]{1,8}$/i.test(p);

      if (isViteOrAsset) {
        return next();
      }

      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        if (!isKnownPageRoute(p)) {
          return res
            .status(404)
            .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
            .end(injectNotFoundIntoHtml(transformed));
        }
        return res
          .status(200)
          .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
          .end(injectPageCanonicalIntoHtml(transformed, p, resolveOrigin(req)));
      } catch (err) {
        return next(err);
      }
    });

    app.use(vite.middlewares);
  }

  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({
      ok: false,
      error: 'An unexpected server error occurred. Please try again.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

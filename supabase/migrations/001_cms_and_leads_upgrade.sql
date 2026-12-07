-- ============================================================================
-- CENTRALIZED BLOG CMS & STUDENT LEAD TRACKING - NON-DESTRUCTIVE MIGRATION
-- Target Project: https://alczjjbvtiepelkttarr.supabase.co
-- Safe to run multiple times (idempotent IF NOT EXISTS / DROP CONSTRAINT IF EXISTS)
-- Preserves all existing rows in public.leads, public.blog_posts, websites, blog_admins
-- ============================================================================

-- 1. Upgrade public.leads for Multi-University Source & Blog Attribution
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS student_name text,
  ADD COLUMN IF NOT EXISTS mobile text,
  ADD COLUMN IF NOT EXISTS university_name text,
  ADD COLUMN IF NOT EXISTS university_slug text,
  ADD COLUMN IF NOT EXISTS source_type text DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS source_page text,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_blog_title text,
  ADD COLUMN IF NOT EXISTS source_blog_slug text,
  ADD COLUMN IF NOT EXISTS form_name text;

-- Backfill compatible fields safely on existing rows without overwriting existing values
UPDATE public.leads
SET
  student_name = COALESCE(student_name, name),
  mobile = COALESCE(mobile, phone),
  university_name = COALESCE(university_name, website_source),
  university_slug = COALESCE(
    university_slug,
    CASE
      WHEN lower(website_source) LIKE '%amity%' THEN 'amity'
      WHEN lower(website_source) LIKE '%gla%' THEN 'gla'
      WHEN lower(website_source) LIKE '%shoolini%' THEN 'shoolini'
      WHEN lower(website_source) LIKE '%manipal%' THEN 'manipal'
      WHEN lower(website_source) LIKE '%lpu%' THEN 'lpu'
      ELSE 'other'
    END
  )
WHERE student_name IS NULL OR university_name IS NULL;

CREATE INDEX IF NOT EXISTS idx_leads_university_slug ON public.leads (university_slug);
CREATE INDEX IF NOT EXISTS idx_leads_source_type ON public.leads (source_type);
CREATE INDEX IF NOT EXISTS idx_leads_created_at_desc ON public.leads (created_at DESC);

-- Ensure Row Level Security is enabled on public.leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Drop overly broad read policies if any existed (does not affect service/secret key)
DROP POLICY IF EXISTS "Public can read leads" ON public.leads;
DROP POLICY IF EXISTS "Anon can read leads" ON public.leads;

-- Allow only valid public lead inserts when anon/publishable client is used directly
-- (Note: This website routes inserts via the hardened server endpoint /api/leads)
DROP POLICY IF EXISTS "Public constrained lead insert" ON public.leads;
CREATE POLICY "Public constrained lead insert"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(COALESCE(name, ''))) >= 2
    AND length(trim(COALESCE(phone, ''))) >= 5
    AND length(trim(COALESCE(website_source, ''))) >= 2
    AND lower(COALESCE(crm_status, 'pending')) IN ('pending', 'new')
  );

-- Only authenticated blog_admins / master_admin can read or update leads if querying directly
DROP POLICY IF EXISTS "Admins can read leads" ON public.leads;
CREATE POLICY "Admins can read leads"
  ON public.leads
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can update leads" ON public.leads;
CREATE POLICY "Admins can update leads"
  ON public.leads
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
    )
  );

-- 2. Upgrade public.blog_posts for Pending Review, Scheduled Publishing, Categories, Authors, FAQs, CTA & SEO
ALTER TABLE public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_status_check;
ALTER TABLE public.blog_posts
  ADD CONSTRAINT blog_posts_status_check
  CHECK (status IN ('draft', 'pending', 'scheduled', 'published'));

ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS category_id text,
  ADD COLUMN IF NOT EXISTS author_id text,
  ADD COLUMN IF NOT EXISTS tags jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS faqs jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS featured_image_alt text,
  ADD COLUMN IF NOT EXISTS featured_image_title text,
  ADD COLUMN IF NOT EXISTS primary_keyword text,
  ADD COLUMN IF NOT EXISTS robots text DEFAULT 'index, follow',
  ADD COLUMN IF NOT EXISTS og_title text,
  ADD COLUMN IF NOT EXISTS og_description text,
  ADD COLUMN IF NOT EXISTS og_image text,
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS cta_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS cta_title text,
  ADD COLUMN IF NOT EXISTS cta_button_text text,
  ADD COLUMN IF NOT EXISTS cta_course text;

-- 3. Optional Dedicated CMS Tables (Multi-Website Isolated via website_id)
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id text NOT NULL REFERENCES public.websites(website_id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (website_id, slug)
);

CREATE TABLE IF NOT EXISTS public.blog_authors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id text NOT NULL REFERENCES public.websites(website_id) ON DELETE CASCADE,
  name text NOT NULL,
  role text DEFAULT 'Editorial Contributor',
  avatar_url text DEFAULT '',
  bio text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id text NOT NULL REFERENCES public.websites(website_id) ON DELETE CASCADE,
  url text NOT NULL,
  storage_path text NOT NULL,
  title text DEFAULT '',
  alt_text text DEFAULT '',
  mime_type text DEFAULT 'image/jpeg',
  size_bytes integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE (website_id, storage_path)
);

CREATE TABLE IF NOT EXISTS public.cms_settings (
  website_id text PRIMARY KEY REFERENCES public.websites(website_id) ON DELETE CASCADE,
  default_cta_enabled boolean DEFAULT true,
  default_cta_title text DEFAULT 'Ready to Advance Your Career with Amity University Online?',
  default_cta_subtitle text DEFAULT 'Speak with an official admission counsellor for fees, Zero-Cost EMI, and eligibility details.',
  default_cta_button_text text DEFAULT 'Apply Now',
  default_robots text DEFAULT 'index, follow',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for categories/authors (only taxonomy, zero PII); admin write access
DROP POLICY IF EXISTS "Public read categories" ON public.blog_categories;
CREATE POLICY "Public read categories" ON public.blog_categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin manage categories" ON public.blog_categories;
CREATE POLICY "Admin manage categories" ON public.blog_categories FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid() AND (ba.role = 'master_admin' OR ba.website_id = website_id)));

DROP POLICY IF EXISTS "Public read authors" ON public.blog_authors;
CREATE POLICY "Public read authors" ON public.blog_authors FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin manage authors" ON public.blog_authors;
CREATE POLICY "Admin manage authors" ON public.blog_authors FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid() AND (ba.role = 'master_admin' OR ba.website_id = website_id)));

DROP POLICY IF EXISTS "Admin manage media" ON public.blog_media;
CREATE POLICY "Admin manage media" ON public.blog_media FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid() AND (ba.role = 'master_admin' OR ba.website_id = website_id)));

DROP POLICY IF EXISTS "Admin manage cms settings" ON public.cms_settings;
CREATE POLICY "Admin manage cms settings" ON public.cms_settings FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid() AND (ba.role = 'master_admin' OR ba.website_id = website_id)));

-- Ensure published blogs and active website metadata are readable when queried with publishable key
DROP POLICY IF EXISTS "Public read published blog posts" ON public.blog_posts;
CREATE POLICY "Public read published blog posts" ON public.blog_posts FOR SELECT TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Public read active websites" ON public.websites;
CREATE POLICY "Public read active websites" ON public.websites FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Ensure blog-images Storage bucket exists & permits public reads and authenticated admin uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-images',
  'blog-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true;

DROP POLICY IF EXISTS "Public read blog-images" ON storage.objects;
CREATE POLICY "Public read blog-images" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'blog-images');

DROP POLICY IF EXISTS "Admin upload blog-images" ON storage.objects;
CREATE POLICY "Admin upload blog-images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'blog-images'
    AND EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin update blog-images" ON storage.objects;
CREATE POLICY "Admin update blog-images" ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'blog-images'
    AND EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin manage blog-images" ON storage.objects;
CREATE POLICY "Admin manage blog-images" ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'blog-images'
    AND EXISTS (SELECT 1 FROM public.blog_admins ba WHERE ba.user_id = auth.uid())
  );



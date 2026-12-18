-- ============================================================================
-- Nourlina Immobilier Marrakech — Supabase Schema & Row Level Security (RLS)
-- Execute this script in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Seller / Owner Leads Table (/vendre -> /api/leads -> /admin)
CREATE TABLE IF NOT EXISTS public.seller_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  property_type TEXT NOT NULL CHECK (property_type IN ('villa', 'riad', 'apartment', 'hotel', 'land', 'commercial')),
  neighborhood TEXT NOT NULL,
  area_sqm INTEGER,
  title_status TEXT NOT NULL CHECK (title_status IN ('titre_foncier', 'requisition', 'melkia')),
  privacy_mode TEXT NOT NULL DEFAULT 'public' CHECK (privacy_mode IN ('public', 'off_market')),
  asking_price_mad BIGINT,
  wants_valuation BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'valued', 'signed', 'archived')),
  admin_notes TEXT NOT NULL DEFAULT ''
);

ALTER TABLE public.seller_leads ENABLE ROW LEVEL SECURITY;

-- Allow public visitors on /vendre to submit new leads without exposing existing leads
DROP POLICY IF EXISTS "Public can submit seller leads" ON public.seller_leads;
CREATE POLICY "Public can submit seller leads"
  ON public.seller_leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow only signed-in agency staff (/admin) to read, update, and archive leads
DROP POLICY IF EXISTS "Authenticated staff can view seller leads" ON public.seller_leads;
CREATE POLICY "Authenticated staff can view seller leads"
  ON public.seller_leads
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated staff can update seller leads" ON public.seller_leads;
CREATE POLICY "Authenticated staff can update seller leads"
  ON public.seller_leads
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated staff can delete seller leads" ON public.seller_leads;
CREATE POLICY "Authenticated staff can delete seller leads"
  ON public.seller_leads
  FOR DELETE
  TO authenticated
  USING (true);

-- 2. Properties Table RLS & Policies (if already created, enforce clean policies)
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold', 'hidden')),
  transaction_type TEXT NOT NULL DEFAULT 'buy' CHECK (transaction_type IN ('buy', 'rent', 'seasonal')),
  property_type TEXT NOT NULL CHECK (property_type IN ('villa', 'riad', 'apartment', 'hotel', 'land', 'commercial')),
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_fr TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  neighborhood TEXT NOT NULL,
  price_mad BIGINT NOT NULL,
  area_sqm INTEGER NOT NULL DEFAULT 0,
  bedrooms INTEGER NOT NULL DEFAULT 0,
  bathrooms INTEGER NOT NULL DEFAULT 0,
  has_titre_foncier BOOLEAN NOT NULL DEFAULT TRUE,
  rental_yield_estimate NUMERIC,
  features TEXT[] NOT NULL DEFAULT '{}',
  cover_image TEXT NOT NULL,
  gallery_images TEXT[] NOT NULL DEFAULT '{}',
  video_url TEXT NOT NULL DEFAULT '',
  badge_label TEXT NOT NULL DEFAULT '',
  hide_price BOOLEAN NOT NULL DEFAULT FALSE,
  hide_neighborhood BOOLEAN NOT NULL DEFAULT FALSE,
  seo_alt_fr TEXT NOT NULL DEFAULT '',
  seo_alt_en TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  agent_name TEXT NOT NULL DEFAULT 'Meriem',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- Migrate pre-existing properties tables safely if created before this schema
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS agent_name TEXT NOT NULL DEFAULT 'Meriem';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS seo_alt_fr TEXT NOT NULL DEFAULT '';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS seo_alt_en TEXT NOT NULL DEFAULT '';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS transaction_type TEXT NOT NULL DEFAULT 'buy';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS rental_yield_estimate NUMERIC;
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS video_url TEXT NOT NULL DEFAULT '';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS badge_label TEXT NOT NULL DEFAULT '';
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS hide_price BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS hide_neighborhood BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_status_check;
ALTER TABLE public.properties
  ADD CONSTRAINT properties_status_check
  CHECK (status IN ('available', 'reserved', 'sold', 'hidden'));

ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_transaction_type_check;
ALTER TABLE public.properties
  ADD CONSTRAINT properties_transaction_type_check
  CHECK (transaction_type IN ('buy', 'rent', 'seasonal'));

ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_property_type_check;
ALTER TABLE public.properties
  ADD CONSTRAINT properties_property_type_check
  CHECK (property_type IN ('villa', 'riad', 'apartment', 'hotel', 'land', 'commercial'));

DROP POLICY IF EXISTS "Public can view properties" ON public.properties;
CREATE POLICY "Public can view properties"
  ON public.properties
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated staff can manage properties" ON public.properties;
CREATE POLICY "Authenticated staff can manage properties"
  ON public.properties
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 3. Storage bucket for property images uploaded via /admin
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read property images" ON storage.objects;
CREATE POLICY "Public read property images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Authenticated upload property images" ON storage.objects;
CREATE POLICY "Authenticated upload property images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Authenticated delete property images" ON storage.objects;
CREATE POLICY "Authenticated delete property images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images');

-- 4. Table-level privileges required alongside RLS for anon & authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON public.seller_leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.seller_leads TO authenticated;
GRANT SELECT ON public.properties TO anon, authenticated;
GRANT ALL ON public.properties TO authenticated;

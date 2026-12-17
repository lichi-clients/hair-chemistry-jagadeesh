-- 001_initial_schema.sql
-- Hair Chemistry – Unisex Family Salon

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Admin allow-list table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Helper function to verify allow-listed active admin
CREATE OR REPLACE FUNCTION public.is_salon_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users a
      WHERE a.is_active = true
        AND (
          a.user_id = auth.uid()
          OR lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
        )
    );
$$;

REVOKE ALL ON FUNCTION public.is_salon_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_salon_admin() TO authenticated, service_role;

-- 3. Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- 4. Services table
CREATE TABLE IF NOT EXISTS public.services (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Men', 'Women', 'Occasion', 'Care')),
  description text NOT NULL,
  price_label text NOT NULL DEFAULT 'Ask for price',
  image_url text NOT NULL,
  image_alt text NOT NULL,
  is_popular boolean NOT NULL DEFAULT false,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Offers table
CREATE TABLE IF NOT EXISTS public.offers (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  price_label text NOT NULL DEFAULT 'Ask for price',
  valid_until text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_offers_updated_at ON public.offers;
CREATE TRIGGER trg_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Gallery items table
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Men', 'Women', 'Bridal & Occasion')),
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  media_url text NOT NULL,
  poster_url text,
  alt text NOT NULL,
  aspect text NOT NULL DEFAULT 'portrait' CHECK (aspect IN ('portrait', 'square')),
  featured_home boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_gallery_updated_at ON public.gallery_items;
CREATE TRIGGER trg_gallery_updated_at
  BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Stylists table
CREATE TABLE IF NOT EXISTS public.stylists (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  specialty text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_stylists_updated_at ON public.stylists;
CREATE TRIGGER trg_stylists_updated_at
  BEFORE UPDATE ON public.stylists
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
  id text PRIMARY KEY,
  author_name text NOT NULL,
  service_name text NOT NULL DEFAULT '',
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Site settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  phone_display text NOT NULL,
  whatsapp_number text NOT NULL,
  hours text NOT NULL DEFAULT '',
  instagram_enabled boolean NOT NULL DEFAULT false,
  instagram_handle text NOT NULL DEFAULT '',
  time_slots text[] NOT NULL DEFAULT ARRAY['10:00 AM', '11:30 AM', '1:00 PM', '3:00 PM', '4:30 PM', '6:00 PM', '7:30 PM'],
  hero_title text NOT NULL,
  hero_subtitle text NOT NULL,
  about_teaser text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Bookings table (private to admins; public inserts go via validated Server Action + service_role)
CREATE TABLE IF NOT EXISTS public.bookings (
  id text PRIMARY KEY,
  reference_code text NOT NULL UNIQUE,
  service_id text NOT NULL,
  service_name text NOT NULL,
  stylist_id text NOT NULL DEFAULT 'any',
  stylist_name text NOT NULL DEFAULT 'Any available stylist',
  date date NOT NULL,
  time_slot text NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookings_date ON public.bookings(date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);

-- 11. Serverless rate-limit bucket table + atomic RPC
CREATE TABLE IF NOT EXISTS public.booking_rate_limits (
  key text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 1
);

CREATE OR REPLACE FUNCTION public.check_booking_rate_limit(
  p_key text,
  p_max integer DEFAULT 5,
  p_window_seconds integer DEFAULT 600
)
RETURNS TABLE(allowed boolean, retry_after_sec integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_row public.booking_rate_limits%ROWTYPE;
  v_elapsed integer;
BEGIN
  INSERT INTO public.booking_rate_limits (key, window_started_at, count)
  VALUES (p_key, v_now, 1)
  ON CONFLICT (key) DO NOTHING;

  IF FOUND THEN
    RETURN QUERY SELECT true, 0;
    RETURN;
  END IF;

  SELECT * INTO v_row
  FROM public.booking_rate_limits
  WHERE key = p_key
  FOR UPDATE;

  v_elapsed := floor(extract(epoch FROM (v_now - v_row.window_started_at)));

  IF v_elapsed >= p_window_seconds THEN
    UPDATE public.booking_rate_limits
    SET window_started_at = v_now, count = 1
    WHERE key = p_key;
    RETURN QUERY SELECT true, 0;
    RETURN;
  END IF;

  IF v_row.count >= p_max THEN
    RETURN QUERY SELECT false, GREATEST(1, p_window_seconds - v_elapsed);
    RETURN;
  END IF;

  UPDATE public.booking_rate_limits
  SET count = v_row.count + 1
  WHERE key = p_key;

  RETURN QUERY SELECT true, 0;
END;
$$;

REVOKE ALL ON FUNCTION public.check_booking_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_booking_rate_limit(text, integer, integer) TO service_role;

-- Lock booking_rate_limits table completely away from anon and authenticated
REVOKE ALL ON TABLE public.booking_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.booking_rate_limits TO service_role;

-- Lock admin_users and bookings privileges at the table level as well as RLS
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.admin_users FROM authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT ALL ON TABLE public.admin_users TO service_role;

REVOKE ALL ON TABLE public.bookings FROM PUBLIC, anon;
REVOKE INSERT ON TABLE public.bookings FROM authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.bookings TO authenticated;
GRANT ALL ON TABLE public.bookings TO service_role;

-- 12. Enable Row Level Security on every table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_rate_limits ENABLE ROW LEVEL SECURITY;

-- admin_users policies: authenticated allow-listed admins can read own record
DROP POLICY IF EXISTS "admin_users_self_read" ON public.admin_users;
CREATE POLICY "admin_users_self_read"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- services policies
DROP POLICY IF EXISTS "services_public_read_visible" ON public.services;
CREATE POLICY "services_public_read_visible"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

DROP POLICY IF EXISTS "services_admin_all" ON public.services;
CREATE POLICY "services_admin_all"
  ON public.services
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- offers policies
DROP POLICY IF EXISTS "offers_public_read_visible" ON public.offers;
CREATE POLICY "offers_public_read_visible"
  ON public.offers
  FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

DROP POLICY IF EXISTS "offers_admin_all" ON public.offers;
CREATE POLICY "offers_admin_all"
  ON public.offers
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- gallery_items policies
DROP POLICY IF EXISTS "gallery_public_read" ON public.gallery_items;
CREATE POLICY "gallery_public_read"
  ON public.gallery_items
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "gallery_admin_all" ON public.gallery_items;
CREATE POLICY "gallery_admin_all"
  ON public.gallery_items
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- stylists policies
DROP POLICY IF EXISTS "stylists_public_read_visible" ON public.stylists;
CREATE POLICY "stylists_public_read_visible"
  ON public.stylists
  FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

DROP POLICY IF EXISTS "stylists_admin_all" ON public.stylists;
CREATE POLICY "stylists_admin_all"
  ON public.stylists
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- reviews policies
DROP POLICY IF EXISTS "reviews_public_read_approved" ON public.reviews;
CREATE POLICY "reviews_public_read_approved"
  ON public.reviews
  FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);

DROP POLICY IF EXISTS "reviews_admin_all" ON public.reviews;
CREATE POLICY "reviews_admin_all"
  ON public.reviews
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- site_settings policies
DROP POLICY IF EXISTS "settings_public_read" ON public.site_settings;
CREATE POLICY "settings_public_read"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "settings_admin_all" ON public.site_settings;
CREATE POLICY "settings_admin_all"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- bookings policies: NO public read or direct insert; admin read/update/delete only
DROP POLICY IF EXISTS "bookings_admin_select" ON public.bookings;
CREATE POLICY "bookings_admin_select"
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (public.is_salon_admin());

DROP POLICY IF EXISTS "bookings_admin_update" ON public.bookings;
CREATE POLICY "bookings_admin_update"
  ON public.bookings
  FOR UPDATE
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

DROP POLICY IF EXISTS "bookings_admin_delete" ON public.bookings;
CREATE POLICY "bookings_admin_delete"
  ON public.bookings
  FOR DELETE
  TO authenticated
  USING (public.is_salon_admin());

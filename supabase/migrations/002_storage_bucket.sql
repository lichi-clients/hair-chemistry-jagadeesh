-- 002_storage_bucket.sql
-- Storage bucket and RLS policies for Hair Chemistry – Unisex Family Salon

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'salon-media',
  'salon-media',
  true,
  26214400,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;

-- Public read access for published media in salon-media
DROP POLICY IF EXISTS "salon_media_public_read" ON storage.objects;
CREATE POLICY "salon_media_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'salon-media');

-- Only allow-listed salon admins can upload, update, or delete files in salon-media
DROP POLICY IF EXISTS "salon_media_admin_insert" ON storage.objects;
CREATE POLICY "salon_media_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'salon-media' AND public.is_salon_admin());

DROP POLICY IF EXISTS "salon_media_admin_update" ON storage.objects;
CREATE POLICY "salon_media_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'salon-media' AND public.is_salon_admin())
  WITH CHECK (bucket_id = 'salon-media' AND public.is_salon_admin());

DROP POLICY IF EXISTS "salon_media_admin_delete" ON storage.objects;
CREATE POLICY "salon_media_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'salon-media' AND public.is_salon_admin());

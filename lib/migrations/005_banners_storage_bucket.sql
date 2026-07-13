-- ============================================================================
-- Migration 005: Storage bucket "banners" (lectura pública, escritura admin)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('banners', 'banners', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view banner images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'banners');

CREATE POLICY "Admins can upload banner images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'banners'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND (users.role)::text = 'admin'::text
    )
  );

CREATE POLICY "Admins can update banner images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'banners'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND (users.role)::text = 'admin'::text
    )
  );

CREATE POLICY "Admins can delete banner images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'banners'
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND (users.role)::text = 'admin'::text
    )
  );

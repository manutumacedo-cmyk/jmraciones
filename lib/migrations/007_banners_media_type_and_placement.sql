-- ============================================================================
-- Migration 007: banners con soporte de video y de múltiples ubicaciones
-- (placement) en la página, no solo el carrusel principal.
-- ============================================================================

ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video'));
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS placement TEXT NOT NULL DEFAULT 'hero';
CREATE INDEX IF NOT EXISTS idx_banners_placement ON public.banners(placement, is_active, sort_order);

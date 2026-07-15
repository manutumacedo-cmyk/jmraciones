-- ============================================================================
-- Migration 009: soporte de video (no solo imagen) en productos y raciones
-- ============================================================================

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video'));
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video'));

-- ============================================================================
-- Migration 010: destacar productos para la vitrina de la home
-- ============================================================================

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured, sort_order) WHERE is_featured = true;

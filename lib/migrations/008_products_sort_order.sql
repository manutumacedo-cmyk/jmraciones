-- ============================================================================
-- Migration 008: posición manual de productos en el catálogo
-- ============================================================================

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON public.products(sort_order);

-- ============================================================================
-- Migration 004: CMS base — tags de producto, peso/imagen por ración, banners
-- ============================================================================

-- Tags por producto (hashtags para filtrado en catálogo)
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS idx_products_tags ON public.products USING GIN (tags);

-- Peso e imagen propia por ración/variante (cada pack es autocontenido)
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(6,2);
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Banners promocionales para el carrusel de la landing
CREATE TABLE IF NOT EXISTS public.banners (
  id BIGSERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  link_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_banners_active_sort ON public.banners(is_active, sort_order);

ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active banners"
  ON public.banners FOR SELECT
  USING (is_active = true);

CREATE POLICY "Only admins can modify banners"
  ON public.banners FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND (users.role)::text = 'admin'::text
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND (users.role)::text = 'admin'::text
    )
  );

-- Nota: la configuración editable de marca (logo, colores, texto del vendedor)
-- se guarda como filas nuevas en la tabla "settings" ya existente (key/value),
-- sin necesidad de una tabla nueva. Ver settingsUpdateSchema en lib/admin-utils.ts.

-- ============================================================================
-- Migration 014: fotos recortadas de N&D y Bionatural cachorro, y NexGard
-- oculto hasta tener la foto real (la que había mezclaba productos que no
-- existen). Aplicada en producción el 2026-12-23.
-- ============================================================================
UPDATE public.products SET image_url = 'https://jmraciones.vercel.app/products/' || slug || '.webp', updated_at = now()
WHERE slug IN ('nd-ancestral-perro-adulto-raza-mediana', 'nd-ancestral-gato-castrado', 'bionatural-cachorro-raza-mediana-y-grande');
UPDATE public.products SET is_active = false, updated_at = now() WHERE slug = 'nexgard-combo-gato';

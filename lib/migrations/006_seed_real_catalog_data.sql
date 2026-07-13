-- ============================================================================
-- Migration 006: cargar en Supabase los mismos datos que hasta ahora vivían
-- hardcodeados en lib/seed-products.ts, para que el catálogo público y el
-- admin lean de la misma fuente. Se preservan los IDs existentes (no había
-- órdenes reales todavía, así que no hay riesgo de referencias rotas).
-- ============================================================================

-- Renombrar categoría 3 para que coincida con los productos reales (roedores)
UPDATE public.categories SET name = 'Roedores', slug = 'roedores' WHERE id = 3;

-- Marcas
INSERT INTO public.brands (id, slug, name) VALUES
  (1, 'old-prince', 'Old Prince'),
  (2, 'biofresh', 'Biofresh'),
  (3, 'guabi', 'Guabí'),
  (4, 'monello', 'Monello'),
  (5, 'canibo', 'Canibó')
ON CONFLICT (id) DO NOTHING;

-- Productos
INSERT INTO public.products (id, slug, name, description, category_id, brand_id, base_price, sku, is_active, tags) VALUES
  (1, 'old-prince-perro-adulto', 'Old Prince - Alimento Perro Adulto', 'Alimento premium para perros adultos con proteína de calidad', 1, 1, 1200, 'OP-PA-001', true, ARRAY['perro','adulto','premium']),
  (2, 'biofresh-perro-cachorros', 'Biofresh - Cachorros', 'Fórmula especial para cachorros en desarrollo', 1, 2, 1500, 'BF-PC-001', true, ARRAY['perro','cachorro']),
  (3, 'guabi-gato-adulto', 'Guabí - Gato Adulto', 'Nutrición completa para gatos adultos', 2, 3, 950, 'GB-GA-001', true, ARRAY['gato','adulto']),
  (4, 'monello-gato-premium', 'Monello - Gato Premium', 'Alimento premium con ingredientes naturales para gatos', 2, 4, 1800, 'MN-GP-001', true, ARRAY['gato','premium']),
  (5, 'old-prince-perro-senior', 'Old Prince - Perro Senior', 'Fórmula especial para perros adultos mayores', 1, 1, 1300, 'OP-PS-001', true, ARRAY['perro','senior']),
  (6, 'canibo-perro-pequeño', 'Canibó - Raza Pequeña', 'Alimento formulado para perros de razas pequeñas', 1, 5, 1150, 'CB-RP-001', true, ARRAY['perro','raza-pequeña']),
  (7, 'guabi-gato-filetes', 'Guabí - Gato Filetes en Salsa', 'Alimento húmedo con filetes de carne en salsa', 2, 3, 450, 'GB-GF-001', true, ARRAY['gato','húmedo']),
  (8, 'biofresh-roedor-mezcla', 'Biofresh - Mezcla Roedores', 'Alimento balanceado para hamsters, conejos y chinchillas', 3, 2, 380, 'BF-RM-001', true, ARRAY['roedor'])
ON CONFLICT (id) DO NOTHING;

-- Variantes (peso_kg derivado de attributes.peso)
INSERT INTO public.product_variants (id, product_id, sku, name, price, stock, weight_kg, attributes) VALUES
  (1, 1, 'OP-PA-15KG', 'Bolsa 15kg', 1200, 45, 15, '{"peso":"15kg","tipo":"bolsa"}'),
  (2, 1, 'OP-PA-25KG', 'Bolsa 25kg', 1800, 30, 25, '{"peso":"25kg","tipo":"bolsa"}'),
  (3, 2, 'BF-PC-3KG', 'Bolsa 3kg', 450, 60, 3, '{"peso":"3kg","tipo":"bolsa"}'),
  (4, 2, 'BF-PC-7KG', 'Bolsa 7kg', 950, 40, 7, '{"peso":"7kg","tipo":"bolsa"}'),
  (5, 2, 'BF-PC-15KG', 'Bolsa 15kg', 1500, 25, 15, '{"peso":"15kg","tipo":"bolsa"}'),
  (6, 3, 'GB-GA-3KG', 'Bolsa 3kg', 600, 50, 3, '{"peso":"3kg","tipo":"bolsa"}'),
  (7, 3, 'GB-GA-7KG', 'Bolsa 7kg', 950, 35, 7, '{"peso":"7kg","tipo":"bolsa"}'),
  (8, 4, 'MN-GP-2KG', 'Bolsa 2kg', 700, 40, 2, '{"peso":"2kg","tipo":"bolsa"}'),
  (9, 4, 'MN-GP-5KG', 'Bolsa 5kg', 1800, 20, 5, '{"peso":"5kg","tipo":"bolsa"}'),
  (10, 5, 'OP-PS-15KG', 'Bolsa 15kg', 1300, 35, 15, '{"peso":"15kg","tipo":"bolsa"}'),
  (11, 6, 'CB-RP-3KG', 'Bolsa 3kg', 500, 55, 3, '{"peso":"3kg","tipo":"bolsa"}'),
  (12, 6, 'CB-RP-7KG', 'Bolsa 7kg', 1150, 40, 7, '{"peso":"7kg","tipo":"bolsa"}'),
  (13, 7, 'GB-GF-170G', 'Lata 170g', 450, 100, 0.17, '{"peso":"170g","tipo":"lata"}'),
  (14, 8, 'BF-RM-500G', 'Bolsa 500g', 380, 70, 0.5, '{"peso":"500g","tipo":"bolsa"}')
ON CONFLICT (id) DO NOTHING;

-- Reset sequences tras insertar con IDs explícitos
SELECT setval('public.brands_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.brands));
SELECT setval('public.products_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.products));
SELECT setval('public.product_variants_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.product_variants));

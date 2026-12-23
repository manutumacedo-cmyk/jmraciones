-- ============================================================================
-- Migration 012: carga del catálogo (106 productos, 137 presentaciones)
--
-- Se corre UNA sola vez, después de la 011. Si se corre de nuevo, corta sin
-- tocar nada (para no pisar precios que se hayan cambiado después en el admin).
-- No borra nada: antes guarda una copia de productos, presentaciones y marcas
-- en las tablas respaldo_20261223_*, y las presentaciones de prueba quedan en
-- un producto oculto. Los productos que ya existían conservan su id.
-- Precio 0 = "Consultar precio" en la tienda (no se puede comprar online).
-- Apaga el descuento de primera compra (se vuelve a prender desde el admin).
-- Stock inicial de las presentaciones nuevas: 10 (ajustar en el admin).
-- ============================================================================

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.respaldo_20261223_products') IS NOT NULL THEN
    RAISE EXCEPTION 'El catálogo ya fue cargado. No hace falta correrlo de nuevo.';
  END IF;
END $$;

CREATE TABLE public.respaldo_20261223_products AS SELECT * FROM public.products;
CREATE TABLE public.respaldo_20261223_variants AS SELECT * FROM public.product_variants;
CREATE TABLE public.respaldo_20261223_brands AS SELECT * FROM public.brands;
ALTER TABLE public.respaldo_20261223_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respaldo_20261223_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respaldo_20261223_brands ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.respaldo_20261223_products, public.respaldo_20261223_variants,
  public.respaldo_20261223_brands FROM anon, authenticated;

-- Por si algún id se cargó a mano sin avanzar el contador
SELECT setval('public.brands_id_seq', (SELECT MAX(id) FROM public.brands));
SELECT setval('public.products_id_seq', (SELECT MAX(id) FROM public.products));
SELECT setval('public.product_variants_id_seq', (SELECT MAX(id) FROM public.product_variants));

-- Marcas
INSERT INTO public.brands (slug, name) VALUES
  ('gran-plus', 'Gran Plus'),
  ('matisse', 'Matisse'),
  ('max', 'Max'),
  ('maxine', 'Maxine'),
  ('nutrican', 'Nutrican'),
  ('primocao', 'Primocao'),
  ('royal-canin', 'Royal Canin'),
  ('three-cats', 'Three Cats'),
  ('three-dogs', 'Three Dogs'),
  ('equilibrio', 'Equilíbrio'),
  ('gemon', 'Gemon'),
  ('hills', 'Hill''s'),
  ('eukanuba', 'Eukanuba'),
  ('wabee', 'Wabee'),
  ('nexgard', 'NexGard')
ON CONFLICT (slug) DO NOTHING;
UPDATE public.brands SET name = 'Pro Plan' WHERE slug = 'proplan';
UPDATE public.brands SET name = 'N&D Ancestral' WHERE slug = 'nyd-ancestral';

CREATE TEMP TABLE carga_p (slug, old_id, old_slug, brand, category_id, name, description, image_url, tags, sort_order)
ON COMMIT DROP AS VALUES
  ('biofresh-perro-adulto-raza-mediana', 7, 'guabi-gato-filetes', 'biofresh', 1, 'Biofresh perro adulto, raza mediana', 'Alimento seco Super Premium para perros adultos de raza mediana.', 'https://jmraciones.vercel.app/products/biofresh-perro-adulto-raza-mediana.webp', ARRAY['Perro', 'Adulto'], 10),
  ('biofresh-perro-adulto-raza-grande', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro adulto, raza grande', 'Alimento seco Super Premium para perros adultos de raza grande y gigante.', 'https://jmraciones.vercel.app/products/biofresh-perro-adulto-raza-grande.webp', ARRAY['Perro', 'Adulto'], 20),
  ('biofresh-perro-adulto-raza-pequena', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro adulto, raza pequeña y mini', 'Alimento seco Super Premium para perros adultos de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/biofresh-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 30),
  ('biofresh-cachorro-raza-mediana', 8, 'biofresh-roedor-mezcla', 'biofresh', 1, 'Biofresh cachorro, raza mediana', 'Alimento seco Super Premium para cachorros de raza mediana.', 'https://jmraciones.vercel.app/products/biofresh-cachorro-raza-mediana.webp', ARRAY['Perro', 'Cachorro'], 40),
  ('biofresh-cachorro-raza-grande', NULL::int, NULL, 'biofresh', 1, 'Biofresh cachorro, raza grande', 'Alimento seco Super Premium para cachorros de raza grande y gigante.', 'https://jmraciones.vercel.app/products/biofresh-cachorro-raza-grande.webp', ARRAY['Perro', 'Cachorro'], 50),
  ('biofresh-cachorro-raza-pequena', 2, 'biofresh-perro-cachorros', 'biofresh', 1, 'Biofresh cachorro, raza pequeña y mini', 'Alimento seco Super Premium para cachorros de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/biofresh-cachorro-raza-pequena.webp', ARRAY['Perro', 'Cachorro'], 60),
  ('biofresh-perro-castrado-raza-grande', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro castrado, raza grande', 'Alimento seco Super Premium para perros castrados de raza grande y gigante.', 'https://jmraciones.vercel.app/products/biofresh-perro-castrado-raza-grande.webp', ARRAY['Perro', 'Castrado'], 70),
  ('biofresh-perro-castrado-raza-mediana', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro castrado, raza mediana', 'Alimento seco Super Premium para perros castrados de raza mediana.', 'https://jmraciones.vercel.app/products/biofresh-perro-castrado-raza-mediana.webp', ARRAY['Perro', 'Castrado'], 80),
  ('biofresh-perro-castrado-raza-pequena', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro castrado, raza pequeña y mini', 'Alimento seco Super Premium para perros castrados de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/biofresh-perro-castrado-raza-pequena.webp', ARRAY['Perro', 'Castrado'], 90),
  ('biofresh-perro-senior-raza-grande', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro senior, raza grande', 'Alimento seco Super Premium para perros mayores de raza grande y gigante.', 'https://jmraciones.vercel.app/products/biofresh-perro-senior-raza-grande.webp', ARRAY['Perro', 'Senior'], 100),
  ('biofresh-perro-senior-raza-mediana', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro senior, raza mediana', 'Alimento seco Super Premium para perros mayores de raza mediana.', 'https://jmraciones.vercel.app/products/biofresh-perro-senior-raza-mediana.webp', ARRAY['Perro', 'Senior'], 110),
  ('biofresh-perro-senior-raza-pequena', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro senior, raza pequeña y mini', 'Alimento seco Super Premium para perros mayores de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/biofresh-perro-senior-raza-pequena.webp', ARRAY['Perro', 'Senior'], 120),
  ('biofresh-perro-light-raza-grande', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro light, raza grande', 'Alimento seco Super Premium light para perros adultos de raza grande y gigante.', 'https://jmraciones.vercel.app/products/biofresh-perro-light-raza-grande.webp', ARRAY['Perro', 'Light'], 130),
  ('biofresh-perro-light-raza-mediana', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro light, raza mediana', 'Alimento seco Super Premium light para perros adultos de raza mediana.', 'https://jmraciones.vercel.app/products/biofresh-perro-light-raza-mediana.webp', ARRAY['Perro', 'Light'], 140),
  ('biofresh-perro-light-raza-pequena', NULL::int, NULL, 'biofresh', 1, 'Biofresh perro light, raza pequeña y mini', 'Alimento seco Super Premium light para perros adultos de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/biofresh-perro-light-raza-pequena.webp', ARRAY['Perro', 'Light'], 150),
  ('biofresh-gato-adulto-salmon', 6, 'canibo-perro-pequeño', 'biofresh', 2, 'Biofresh gato adulto, salmón', 'Alimento seco Super Premium sin granos para gatos adultos. Sabor salmón.', 'https://jmraciones.vercel.app/products/biofresh-gato-adulto-salmon.webp', ARRAY['Gato', 'Adulto'], 160),
  ('biofresh-gato-castrado-salmon', 5, 'old-prince-perro-senior', 'biofresh', 2, 'Biofresh gato castrado, salmón', 'Alimento seco Super Premium sin granos para gatos castrados. Sabor salmón.', 'https://jmraciones.vercel.app/products/biofresh-gato-castrado-salmon.webp', ARRAY['Gato', 'Castrado'], 170),
  ('biofresh-gato-adulto-pollo', NULL::int, NULL, 'biofresh', 2, 'Biofresh gato adulto, pollo', 'Alimento seco Super Premium sin granos para gatos adultos. Sabor pollo.', 'https://jmraciones.vercel.app/products/biofresh-gato-adulto-pollo.webp', ARRAY['Gato', 'Adulto'], 180),
  ('biofresh-gato-castrado-pollo', NULL::int, NULL, 'biofresh', 2, 'Biofresh gato castrado, pollo', 'Alimento seco Super Premium sin granos para gatos castrados. Sabor pollo.', 'https://jmraciones.vercel.app/products/biofresh-gato-castrado-pollo.webp', ARRAY['Gato', 'Castrado'], 190),
  ('biofresh-gato-senior-pollo', NULL::int, NULL, 'biofresh', 2, 'Biofresh gato senior, pollo', 'Alimento seco Super Premium sin granos para gatos mayores. Sabor pollo.', 'https://jmraciones.vercel.app/products/biofresh-gato-senior-pollo.webp', ARRAY['Gato', 'Senior'], 200),
  ('biofresh-gato-senior-salmon', NULL::int, NULL, 'biofresh', 2, 'Biofresh gato senior, salmón', 'Alimento seco Super Premium sin granos para gatos mayores. Sabor salmón.', 'https://jmraciones.vercel.app/products/biofresh-gato-senior-salmon.webp', ARRAY['Gato', 'Senior'], 210),
  ('biofresh-gatitos-pollo', NULL::int, NULL, 'biofresh', 2, 'Biofresh gatitos, pollo', 'Alimento seco Super Premium sin granos para gatitos. Sabor pollo.', 'https://jmraciones.vercel.app/products/biofresh-gatitos-pollo.webp', ARRAY['Gato', 'Cachorro'], 220),
  ('biofresh-gatitos-salmon', 4, 'monello-gato-premium', 'biofresh', 2, 'Biofresh gatitos, salmón', 'Alimento seco Super Premium sin granos para gatitos. Sabor salmón.', 'https://jmraciones.vercel.app/products/biofresh-gatitos-salmon.webp', ARRAY['Gato', 'Cachorro'], 230),
  ('bionatural-perro-adulto', NULL::int, NULL, 'bionatural', 1, 'Bionatural Prime perro adulto, raza mediana y grande', 'Alimento seco para perros adultos de raza mediana y grande. Sabor pollo.', 'https://jmraciones.vercel.app/products/bionatural-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 240),
  ('bionatural-cachorro-raza-mediana-y-grande', 10, 'ff-ff', 'bionatural', 1, 'Bionatural Prime cachorro, raza mediana y grande', 'Alimento seco para cachorros de raza mediana y grande.', NULL, ARRAY['Perro', 'Cachorro'], 250),
  ('bionatural-gato-castrado-salmon', NULL::int, NULL, 'bionatural', 2, 'Bionatural Prime gato castrado, salmón', 'Alimento seco para gatos castrados. Sabor salmón.', 'https://jmraciones.vercel.app/products/bionatural-gato-castrado-salmon.webp', ARRAY['Gato', 'Castrado'], 260),
  ('equilibrio-perro-adulto-raza-mediana', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio perro adulto, raza mediana', 'Alimento seco Super Premium para perros adultos de raza mediana. Sabor pollo.', 'https://jmraciones.vercel.app/products/equilibrio-perro-adulto-raza-mediana.webp', ARRAY['Perro', 'Adulto'], 270),
  ('equilibrio-cachorro-raza-mediana', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio cachorro, raza mediana', 'Alimento seco Super Premium para cachorros de raza mediana. Sabor pollo.', 'https://jmraciones.vercel.app/products/equilibrio-cachorro-raza-mediana.webp', ARRAY['Perro', 'Cachorro'], 280),
  ('equilibrio-perro-adulto-todas-las-razas', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio perro adulto, todas las razas', 'Alimento seco Super Premium para perros adultos de todas las razas.', 'https://jmraciones.vercel.app/products/equilibrio-perro-adulto-todas-las-razas.webp', ARRAY['Perro', 'Adulto'], 290),
  ('equilibrio-perro-adulto-raza-grande', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio perro adulto, raza grande', 'Alimento seco Super Premium para perros adultos de raza grande.', 'https://jmraciones.vercel.app/products/equilibrio-perro-adulto-raza-grande.webp', ARRAY['Perro', 'Adulto'], 300),
  ('equilibrio-perro-adulto-raza-pequena', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio perro adulto, raza pequeña', 'Alimento seco Super Premium para perros adultos de raza pequeña.', 'https://jmraciones.vercel.app/products/equilibrio-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 310),
  ('equilibrio-cachorro-todas-las-razas', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio cachorro, todas las razas', 'Alimento seco Super Premium para cachorros de todas las razas.', 'https://jmraciones.vercel.app/products/equilibrio-cachorro-todas-las-razas.webp', ARRAY['Perro', 'Cachorro'], 320),
  ('equilibrio-cachorro-raza-grande', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio cachorro, raza grande', 'Alimento seco Super Premium para cachorros de raza grande.', 'https://jmraciones.vercel.app/products/equilibrio-cachorro-raza-grande.webp', ARRAY['Perro', 'Cachorro'], 330),
  ('equilibrio-cachorro-raza-pequena', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio cachorro, raza pequeña', 'Alimento seco Super Premium para cachorros de raza pequeña.', 'https://jmraciones.vercel.app/products/equilibrio-cachorro-raza-pequena.webp', ARRAY['Perro', 'Cachorro'], 340),
  ('equilibrio-gato-adulto', NULL::int, NULL, 'equilibrio', 2, 'Equilíbrio gato adulto', 'Alimento seco Super Premium para gatos adultos. Ayuda a controlar las bolas de pelo.', 'https://jmraciones.vercel.app/products/equilibrio-gato-adulto.webp', ARRAY['Gato', 'Adulto'], 350),
  ('equilibrio-gato-castrado', NULL::int, NULL, 'equilibrio', 2, 'Equilíbrio gato castrado', 'Alimento seco Super Premium para gatos castrados. Ayuda a controlar las bolas de pelo.', 'https://jmraciones.vercel.app/products/equilibrio-gato-castrado.webp', ARRAY['Gato', 'Castrado'], 360),
  ('equilibrio-gatitos', NULL::int, NULL, 'equilibrio', 2, 'Equilíbrio gatitos', 'Alimento seco Super Premium para gatitos.', 'https://jmraciones.vercel.app/products/equilibrio-gatitos.webp', ARRAY['Gato', 'Cachorro'], 370),
  ('gran-plus-choice-perro-adulto', NULL::int, NULL, 'gran-plus', 1, 'Gran Plus Choice perro adulto', 'Alimento seco para perros adultos. Sabor pollo y carne.', 'https://jmraciones.vercel.app/products/gran-plus-choice-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 380),
  ('gran-plus-menu-perro-adulto', NULL::int, NULL, 'gran-plus', 1, 'Gran Plus Menú perro adulto', 'Alimento seco para perros adultos. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/gran-plus-menu-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 390),
  ('gran-plus-gourmet-perro-adulto', NULL::int, NULL, 'gran-plus', 1, 'Gran Plus Gourmet perro adulto, raza mediana y grande', 'Alimento seco para perros adultos de raza mediana y grande. Sabor cordero y arroz.', 'https://jmraciones.vercel.app/products/gran-plus-gourmet-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 400),
  ('gran-plus-gourmet-gato-castrado', NULL::int, NULL, 'gran-plus', 2, 'Gran Plus Gourmet gato castrado', 'Alimento seco para gatos castrados. Sabor salmón y pollo.', 'https://jmraciones.vercel.app/products/gran-plus-gourmet-gato-castrado.webp', ARRAY['Gato', 'Castrado'], 410),
  ('gran-plus-galletas-perro', NULL::int, NULL, 'gran-plus', 1, 'Gran Plus galletas para perros', 'Galletas para perros, sabor carne o pollo. Decinos cuál preferís al hacer el pedido.', 'https://jmraciones.vercel.app/products/gran-plus-galletas-perro.webp', ARRAY['Perro', 'Snack'], 420),
  ('matisse-gato-castrado-salmon', NULL::int, NULL, 'matisse', 2, 'Matisse gato castrado, salmón', 'Alimento seco para gatos castrados. Sabor salmón.', 'https://jmraciones.vercel.app/products/matisse-gato-castrado-salmon.webp', ARRAY['Gato', 'Castrado'], 430),
  ('matisse-gato-castrado-pollo', 26, 'matisse-premium-quality-castrado-para-gato-adulto-todos-los-tamanos-sabor-pollo-de-7-5-kg', 'matisse', 2, 'Matisse gato castrado, pollo', 'Alimento seco para gatos castrados. Sabor pollo.', 'https://jmraciones.vercel.app/products/matisse-gato-castrado-pollo.webp', ARRAY['Gato', 'Castrado'], 440),
  ('matisse-gato-castrado-cordero', NULL::int, NULL, 'matisse', 2, 'Matisse gato castrado, cordero', 'Alimento seco para gatos castrados. Sabor cordero.', 'https://jmraciones.vercel.app/products/matisse-gato-castrado-cordero.webp', ARRAY['Gato', 'Castrado'], 450),
  ('max-performance-perro-adulto', NULL::int, NULL, 'max', 1, 'Max Performance perro adulto', 'Alimento seco para perros adultos. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/max-performance-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 460),
  ('max-mature-perro', NULL::int, NULL, 'max', 1, 'Max Mature, 7 años o más', 'Alimento seco para perros de 7 años o más. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/max-mature-perro.webp', ARRAY['Perro', 'Senior'], 470),
  ('max-light-perro', NULL::int, NULL, 'max', 1, 'Max Light perro adulto', 'Alimento seco light para perros adultos. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/max-light-perro.webp', ARRAY['Perro', 'Light'], 480),
  ('max-carne-perro-adulto', NULL::int, NULL, 'max', 1, 'Max carne perro adulto', 'Alimento seco para perros adultos. Sabor carne.', 'https://jmraciones.vercel.app/products/max-carne-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 490),
  ('max-carne-cachorro', NULL::int, NULL, 'max', 1, 'Max carne cachorro', 'Alimento seco para cachorros. Sabor carne.', 'https://jmraciones.vercel.app/products/max-carne-cachorro.webp', ARRAY['Perro', 'Cachorro'], 500),
  ('maxine-perro-adulto', 27, 'maxine-perro-adulto-super-premium-21k-4kg', 'maxine', 1, 'Maxine perro adulto', 'Alimento seco Super Premium para perros adultos.', 'https://jmraciones.vercel.app/products/maxine-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 510),
  ('maxine-cachorro', NULL::int, NULL, 'maxine', 1, 'Maxine cachorro', 'Alimento seco Super Premium para cachorros.', 'https://jmraciones.vercel.app/products/maxine-cachorro.webp', ARRAY['Perro', 'Cachorro'], 520),
  ('maxine-perro-adulto-raza-pequena', NULL::int, NULL, 'maxine', 1, 'Maxine perro adulto, raza pequeña', 'Alimento seco Super Premium para perros adultos de raza pequeña.', 'https://jmraciones.vercel.app/products/maxine-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 530),
  ('maxine-perro-senior', NULL::int, NULL, 'maxine', 1, 'Maxine perro senior', 'Alimento seco Super Premium para perros mayores.', 'https://jmraciones.vercel.app/products/maxine-perro-senior.webp', ARRAY['Perro', 'Senior'], 540),
  ('maxine-gato-adulto', NULL::int, NULL, 'maxine', 2, 'Maxine gato adulto', 'Alimento seco Super Premium para gatos adultos.', 'https://jmraciones.vercel.app/products/maxine-gato-adulto.webp', ARRAY['Gato', 'Adulto'], 550),
  ('maxine-gato-castrado', NULL::int, NULL, 'maxine', 2, 'Maxine gato castrado', 'Alimento seco Super Premium para gatos castrados.', 'https://jmraciones.vercel.app/products/maxine-gato-castrado.webp', ARRAY['Gato', 'Castrado'], 560),
  ('nutrican-perro-adulto', NULL::int, NULL, 'nutrican', 1, 'Nutrican perro adulto', 'Alimento seco para perros adultos.', 'https://jmraciones.vercel.app/products/nutrican-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 570),
  ('nutrican-cordero-perro-adulto', NULL::int, NULL, 'nutrican', 1, 'Nutrican cordero perro adulto', 'Alimento seco para perros adultos. Sabor cordero.', 'https://jmraciones.vercel.app/products/nutrican-cordero-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 580),
  ('nutrican-cachorro', NULL::int, NULL, 'nutrican', 1, 'Nutrican cachorro', 'Alimento seco para cachorros.', 'https://jmraciones.vercel.app/products/nutrican-cachorro.webp', ARRAY['Perro', 'Cachorro'], 590),
  ('primocao-perro-adulto', NULL::int, NULL, 'primocao', 1, 'Primocao Premium perro adulto, raza mediana y grande', 'Alimento seco para perros adultos de raza mediana y grande.', 'https://jmraciones.vercel.app/products/primocao-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 600),
  ('primocao-perro-adulto-raza-pequena', NULL::int, NULL, 'primocao', 1, 'Primocao Premium perro adulto, raza pequeña', 'Alimento seco para perros adultos de raza pequeña.', 'https://jmraciones.vercel.app/products/primocao-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 610),
  ('primocao-cachorro', NULL::int, NULL, 'primocao', 1, 'Primocao Premium cachorro', 'Alimento seco para cachorros. Sabor carne y leche.', 'https://jmraciones.vercel.app/products/primocao-cachorro.webp', ARRAY['Perro', 'Cachorro'], 620),
  ('pro-plan-perro-adulto-raza-mediana', 20, 'pro-plan-comida-para-perro-adulto-raza-mediana-15kg-sabor-pollo', 'proplan', 1, 'Pro Plan perro adulto, raza mediana', 'Alimento seco Super Premium para perros adultos de raza mediana. Sabor pollo.', 'https://jmraciones.vercel.app/products/pro-plan-perro-adulto-raza-mediana.webp', ARRAY['Perro', 'Adulto'], 630),
  ('pro-plan-perro-adulto-raza-pequena', 21, 'pro-plan-optihealth-raza-pequena-para-perro-adulto-de-raza-pequena-sabor-pollo-y-arroz-de-7-5-kg', 'proplan', 1, 'Pro Plan perro adulto, raza pequeña', 'Alimento seco Super Premium para perros adultos de raza pequeña. Sabor pollo.', 'https://jmraciones.vercel.app/products/pro-plan-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 640),
  ('pro-plan-cachorro-raza-mediana', NULL::int, NULL, 'proplan', 1, 'Pro Plan cachorro, raza mediana', 'Alimento seco Super Premium para cachorros de raza mediana. Sabor pollo.', 'https://jmraciones.vercel.app/products/pro-plan-cachorro-raza-mediana.webp', ARRAY['Perro', 'Cachorro'], 650),
  ('pro-plan-cachorro-raza-pequena', 11, 'proplan-cachorro', 'proplan', 1, 'Pro Plan cachorro, raza pequeña', 'Alimento seco Super Premium para cachorros de raza pequeña. Sabor pollo.', 'https://jmraciones.vercel.app/products/pro-plan-cachorro-raza-pequena.webp', ARRAY['Perro', 'Cachorro'], 660),
  ('pro-plan-calorias-reducidas-perro', 23, 'pro-plan-optifit-reduced-calorie-para-perro-adulto-de-raza-mediana-y-grande-sabor-pollo-y-arroz-de-1', 'proplan', 1, 'Pro Plan calorías reducidas, raza mediana y grande', 'Alimento seco Super Premium con calorías reducidas para perros adultos de raza mediana y grande.', 'https://jmraciones.vercel.app/products/pro-plan-calorias-reducidas-perro.webp', ARRAY['Perro', 'Light'], 670),
  ('pro-plan-urinary-gato', 22, 'pro-plan-optitract-urinary-para-gato-adulto-de-7-5-kg', 'proplan', 2, 'Pro Plan Urinary gato adulto', 'Alimento seco Super Premium para gatos adultos, línea Urinary.', 'https://jmraciones.vercel.app/products/pro-plan-urinary-gato.webp', ARRAY['Gato', 'Adulto'], 680),
  ('royal-canin-maxi-adulto', NULL::int, NULL, 'royal-canin', 1, 'Royal Canin Maxi, perro adulto raza grande', 'Alimento seco para perros adultos de raza grande, de 26 a 44 kg.', 'https://jmraciones.vercel.app/products/royal-canin-maxi-adulto.webp', ARRAY['Perro', 'Adulto'], 690),
  ('royal-canin-mini-adulto', NULL::int, NULL, 'royal-canin', 1, 'Royal Canin Mini, perro adulto raza pequeña', 'Alimento seco para perros adultos de raza pequeña, de hasta 10 kg.', 'https://jmraciones.vercel.app/products/royal-canin-mini-adulto.webp', ARRAY['Perro', 'Adulto'], 700),
  ('royal-canin-fit-gato-adulto', NULL::int, NULL, 'royal-canin', 2, 'Royal Canin Fit, gato adulto', 'Alimento seco para gatos adultos de actividad moderada.', 'https://jmraciones.vercel.app/products/royal-canin-fit-gato-adulto.webp', ARRAY['Gato', 'Adulto'], 710),
  ('three-cats-super-premium-castrado-pollo', NULL::int, NULL, 'three-cats', 2, 'Three Cats Super Premium gato castrado, pollo', 'Alimento seco Super Premium para gatos castrados. Sabor pollo. Ayuda a controlar las bolas de pelo.', 'https://jmraciones.vercel.app/products/three-cats-super-premium-castrado-pollo.webp', ARRAY['Gato', 'Castrado'], 720),
  ('three-cats-super-premium-castrado-salmon', NULL::int, NULL, 'three-cats', 2, 'Three Cats Super Premium gato castrado, salmón', 'Alimento seco Super Premium para gatos castrados. Sabor salmón.', 'https://jmraciones.vercel.app/products/three-cats-super-premium-castrado-salmon.webp', ARRAY['Gato', 'Castrado'], 730),
  ('three-cats-super-premium-gatitos', NULL::int, NULL, 'three-cats', 2, 'Three Cats Super Premium gatitos', 'Alimento seco Super Premium para gatitos. Sabor pollo.', 'https://jmraciones.vercel.app/products/three-cats-super-premium-gatitos.webp', ARRAY['Gato', 'Cachorro'], 740),
  ('three-cats-original-gato-castrado', NULL::int, NULL, 'three-cats', 2, 'Three Cats Original gato castrado', 'Alimento seco para gatos castrados.', 'https://jmraciones.vercel.app/products/three-cats-original-gato-castrado.webp', ARRAY['Gato', 'Castrado'], 750),
  ('three-dogs-super-premium-adulto-raza-mediana-y-grande', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Super Premium perro adulto, raza mediana y grande', 'Alimento seco Super Premium para perros adultos de raza mediana y grande. Sabor carne y arroz.', 'https://jmraciones.vercel.app/products/three-dogs-super-premium-adulto-raza-mediana-y-grande.webp', ARRAY['Perro', 'Adulto'], 760),
  ('three-dogs-super-premium-adulto-raza-pequena', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Super Premium perro adulto, raza pequeña y mini', 'Alimento seco Super Premium para perros adultos de raza pequeña y mini. Sabor pollo y zanahoria.', 'https://jmraciones.vercel.app/products/three-dogs-super-premium-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 770),
  ('three-dogs-super-premium-cachorro', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Super Premium cachorro, raza mediana y grande', 'Alimento seco Super Premium para cachorros de raza mediana y grande. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/three-dogs-super-premium-cachorro.webp', ARRAY['Perro', 'Cachorro'], 780),
  ('three-dogs-super-premium-senior', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Super Premium senior', 'Alimento seco Super Premium para perros de 7 años o más.', 'https://jmraciones.vercel.app/products/three-dogs-super-premium-senior.webp', ARRAY['Perro', 'Senior'], 790),
  ('three-dogs-original-perro-adulto', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Original perro adulto, raza mediana y grande', 'Alimento seco para perros adultos de raza mediana y grande. Sabor pollo, carne y arroz.', 'https://jmraciones.vercel.app/products/three-dogs-original-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 800),
  ('three-dogs-original-cachorro', NULL::int, NULL, 'three-dogs', 1, 'Three Dogs Original cachorro, raza mediana y grande', 'Alimento seco para cachorros de raza mediana y grande. Sabor pollo, carne y arroz.', 'https://jmraciones.vercel.app/products/three-dogs-original-cachorro.webp', ARRAY['Perro', 'Cachorro'], 810),
  ('frost-perro-adulto-raza-mediana-y-grande', 29, 'frost-alimento-seco-super-premium-perro-adulto-raza-mediana-grande-15kg-mix', 'frost', 1, 'Frost perro adulto, raza mediana y grande', 'Alimento seco Super Premium para perros adultos de raza mediana y grande.', 'https://jmraciones.vercel.app/products/frost-perro-adulto-raza-mediana-y-grande.webp', ARRAY['Perro', 'Adulto'], 820),
  ('frost-perro-adulto-raza-pequena', NULL::int, NULL, 'frost', 1, 'Frost perro adulto, raza pequeña y mini', 'Alimento seco Super Premium para perros adultos de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/frost-perro-adulto-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 830),
  ('frost-cachorro-raza-pequena', NULL::int, NULL, 'frost', 1, 'Frost cachorro, raza pequeña y mini', 'Alimento seco Super Premium para cachorros de raza pequeña y mini.', 'https://jmraciones.vercel.app/products/frost-cachorro-raza-pequena.webp', ARRAY['Perro', 'Cachorro'], 840),
  ('frost-perro-senior', NULL::int, NULL, 'frost', 1, 'Frost perro senior, raza mediana y grande', 'Alimento seco Super Premium para perros mayores de raza mediana y grande.', 'https://jmraciones.vercel.app/products/frost-perro-senior.webp', ARRAY['Perro', 'Senior'], 850),
  ('frost-perro-light', NULL::int, NULL, 'frost', 1, 'Frost perro light, todas las razas', 'Alimento seco Super Premium light para perros adultos de todas las razas.', 'https://jmraciones.vercel.app/products/frost-perro-light.webp', ARRAY['Perro', 'Light'], 860),
  ('frost-gato-castrado', 30, 'frost-super-premium-gato-castrado-comida-seca-cat-indoor-8-5kg-mix', 'frost', 2, 'Frost gato castrado, interior', 'Alimento seco Super Premium para gatos castrados de interior.', 'https://jmraciones.vercel.app/products/frost-gato-castrado.webp', ARRAY['Gato', 'Castrado'], 870),
  ('gemon-perro-adulto', NULL::int, NULL, 'gemon', 1, 'Gemon perro adulto, todas las razas', 'Alimento seco para perros adultos de todas las razas. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/gemon-perro-adulto.webp', ARRAY['Perro', 'Adulto'], 880),
  ('gemon-cachorro', NULL::int, NULL, 'gemon', 1, 'Gemon cachorro, todas las razas', 'Alimento seco para cachorros de todas las razas. Sabor pollo y arroz.', 'https://jmraciones.vercel.app/products/gemon-cachorro.webp', ARRAY['Perro', 'Cachorro'], 890),
  ('nd-ancestral-perro-adulto-raza-mediana', 1, 'old-prince-perro-adulto', 'nyd-ancestral', 1, 'N&D Ancestral perro adulto, raza mediana', 'Alimento seco para perros adultos de raza mediana.', NULL, ARRAY['Perro', 'Adulto'], 900),
  ('nd-ancestral-gato-castrado', 3, 'guabi-gato-adulto', 'nyd-ancestral', 2, 'N&D Ancestral gato castrado', 'Alimento seco para gatos adultos castrados. Sabor pollo.', NULL, ARRAY['Gato', 'Castrado'], 910),
  ('hills-perro-adulto-raza-pequena', 25, 'hills-perro-raza-pequena-12-kg', 'hills', 1, 'Hill''s perro adulto, raza pequeña', 'Alimento seco para perros adultos de raza pequeña.', NULL, ARRAY['Perro', 'Adulto'], 920),
  ('hills-gato-adulto', 24, 'hills-gato-adulto-1-6-anos-7-25kg-4-9-calificacion-4-9-de-5-128-opiniones-128', 'hills', 2, 'Hill''s gato adulto, 1 a 6 años', 'Alimento seco para gatos adultos de 1 a 6 años.', NULL, ARRAY['Gato', 'Adulto'], 930),
  ('eukanuba-perro-adulto-raza-grande', 28, 'eukanuba-adult-para-perro-adulto-de-raza-grande-sabor-mix-en-bolsa-de-18kg', 'eukanuba', 1, 'Eukanuba perro adulto, raza grande', 'Alimento seco para perros adultos de raza grande.', NULL, ARRAY['Perro', 'Adulto'], 940),
  ('equilibrio-veterinary-renal', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Renal, perro', 'Alimento seco de uso veterinario para perros, línea Renal. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-renal.webp', ARRAY['Perro', 'Veterinario'], 950),
  ('equilibrio-veterinary-urinary', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Urinary, perro', 'Alimento seco de uso veterinario para perros, línea Urinary. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-urinary.webp', ARRAY['Perro', 'Veterinario'], 960),
  ('equilibrio-veterinary-intestinal', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Intestinal, perro', 'Alimento seco de uso veterinario para perros, línea Intestinal. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-intestinal.webp', ARRAY['Perro', 'Veterinario'], 970),
  ('equilibrio-veterinary-hepatic', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Hepatic, perro', 'Alimento seco de uso veterinario para perros, línea Hepatic. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-hepatic.webp', ARRAY['Perro', 'Veterinario'], 980),
  ('equilibrio-veterinary-hipoalergenico', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Hypoallergenic, perro', 'Alimento seco de uso veterinario para perros, línea Hypoallergenic. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-hipoalergenico.webp', ARRAY['Perro', 'Veterinario'], 990),
  ('equilibrio-veterinary-obesity-diabetic', NULL::int, NULL, 'equilibrio', 1, 'Equilíbrio Veterinary Obesity & Diabetic, perro', 'Alimento seco de uso veterinario para perros, línea Obesity & Diabetic. Usalo solo si te lo indicó el veterinario.', 'https://jmraciones.vercel.app/products/equilibrio-veterinary-obesity-diabetic.webp', ARRAY['Perro', 'Veterinario'], 1000),
  ('max-vita-buffet-perro-raza-pequena', NULL::int, NULL, 'max', 1, 'Max Vita Buffet perro adulto, raza pequeña', 'Alimento seco para perros adultos de raza pequeña. Sabor pollo y vegetales.', 'https://jmraciones.vercel.app/products/max-vita-buffet-perro-raza-pequena.webp', ARRAY['Perro', 'Adulto'], 1010),
  ('max-vita-cachorro', NULL::int, NULL, 'max', 1, 'Max Vita cachorro', 'Alimento seco para cachorros. Sabor pollo.', 'https://jmraciones.vercel.app/products/max-vita-cachorro.webp', ARRAY['Perro', 'Cachorro'], 1020),
  ('cama-wabee-rectangular', NULL::int, NULL, 'wabee', 1, 'Cama Wabee rectangular', 'Cama rectangular para perros y gatos.', 'https://jmraciones.vercel.app/products/cama-wabee-rectangular.webp', ARRAY['Perro', 'Gato', 'Cama'], 1030),
  ('cama-wabee-acolchada', NULL::int, NULL, 'wabee', 1, 'Cama Wabee acolchada', 'Cama acolchada para perros y gatos.', 'https://jmraciones.vercel.app/products/cama-wabee-acolchada.webp', ARRAY['Perro', 'Gato', 'Cama'], 1040),
  ('cama-wabee-redonda', NULL::int, NULL, 'wabee', 1, 'Cama Wabee redonda', 'Cama redonda para perros y gatos.', 'https://jmraciones.vercel.app/products/cama-wabee-redonda.webp', ARRAY['Perro', 'Gato', 'Cama'], 1050),
  ('nexgard-combo-gato', 19, 'fff', 'nexgard', 2, 'NexGard Combo para gatos', 'Pipeta para gatos contra pulgas, sarna y gusanos. Decinos cuánto pesa tu gato para pasarte la medida justa.', NULL, ARRAY['Gato', 'Pipeta'], 1060);

CREATE TEMP TABLE carga_v (slug, old_id, sku, name, price, weight_kg)
ON COMMIT DROP AS VALUES
  ('biofresh-perro-adulto-raza-mediana', 13, 'JM-001-1', 'Bolsa 15 kg', 4000, 15),
  ('biofresh-perro-adulto-raza-grande', NULL::int, 'JM-002-1', 'Bolsa 15 kg', 4000, 15),
  ('biofresh-perro-adulto-raza-pequena', NULL::int, 'JM-003-1', 'Bolsa 3 kg', 1390, 3),
  ('biofresh-perro-adulto-raza-pequena', NULL::int, 'JM-003-2', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-adulto-raza-pequena', NULL::int, 'JM-003-3', 'Bolsa 15 kg', 4590, 15),
  ('biofresh-cachorro-raza-mediana', 14, 'JM-004-1', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-cachorro-raza-mediana', NULL::int, 'JM-004-2', 'Bolsa 15 kg', 4000, 15),
  ('biofresh-cachorro-raza-grande', NULL::int, 'JM-005-1', 'Bolsa 15 kg', 4000, 15),
  ('biofresh-cachorro-raza-pequena', 3, 'JM-006-1', 'Bolsa 3 kg', 1390, 3),
  ('biofresh-cachorro-raza-pequena', NULL::int, 'JM-006-2', 'Bolsa 10,1 kg', 3590, 10.1),
  ('biofresh-perro-castrado-raza-grande', NULL::int, 'JM-007-1', 'Bolsa 15 kg', 4590, 15),
  ('biofresh-perro-castrado-raza-mediana', NULL::int, 'JM-008-1', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-castrado-raza-pequena', NULL::int, 'JM-009-1', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-senior-raza-grande', NULL::int, 'JM-010-1', 'Bolsa 15 kg', 4590, 15),
  ('biofresh-perro-senior-raza-mediana', NULL::int, 'JM-011-1', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-senior-raza-pequena', NULL::int, 'JM-012-1', 'Bolsa 3 kg', 1390, 3),
  ('biofresh-perro-senior-raza-pequena', NULL::int, 'JM-012-2', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-light-raza-grande', NULL::int, 'JM-013-1', 'Bolsa 15 kg', 4740, 15),
  ('biofresh-perro-light-raza-mediana', NULL::int, 'JM-014-1', 'Bolsa 10,1 kg', 3490, 10.1),
  ('biofresh-perro-light-raza-pequena', NULL::int, 'JM-015-1', 'Bolsa 3 kg', 1390, 3),
  ('biofresh-gato-adulto-salmon', 11, 'JM-016-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-adulto-salmon', 12, 'JM-016-2', 'Bolsa 7,5 kg', 3410, 7.5),
  ('biofresh-gato-castrado-salmon', NULL::int, 'JM-017-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-castrado-salmon', 10, 'JM-017-2', 'Bolsa 7,5 kg', 3410, 7.5),
  ('biofresh-gato-adulto-pollo', NULL::int, 'JM-018-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-adulto-pollo', NULL::int, 'JM-018-2', 'Bolsa 7,5 kg', 4390, 7.5),
  ('biofresh-gato-castrado-pollo', NULL::int, 'JM-019-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-castrado-pollo', NULL::int, 'JM-019-2', 'Bolsa 7,5 kg', 4390, 7.5),
  ('biofresh-gato-senior-pollo', NULL::int, 'JM-020-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-senior-pollo', NULL::int, 'JM-020-2', 'Bolsa 7,5 kg', 4190, 7.5),
  ('biofresh-gato-senior-salmon', NULL::int, 'JM-021-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gato-senior-salmon', NULL::int, 'JM-021-2', 'Bolsa 7,5 kg', 4190, 7.5),
  ('biofresh-gatitos-pollo', NULL::int, 'JM-022-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gatitos-salmon', 8, 'JM-023-1', 'Bolsa 1,5 kg', 1240, 1.5),
  ('biofresh-gatitos-salmon', 9, 'JM-023-2', 'Bolsa 7,5 kg', 3990, 7.5),
  ('bionatural-perro-adulto', NULL::int, 'JM-024-1', 'Bolsa 15 + 2,5 kg', 3490, 17.5),
  ('bionatural-cachorro-raza-mediana-y-grande', 17, 'JM-025-1', 'Bolsa 15 kg', 3490, 15),
  ('bionatural-gato-castrado-salmon', NULL::int, 'JM-026-1', 'Bolsa 1,5 kg', 750, 1.5),
  ('bionatural-gato-castrado-salmon', NULL::int, 'JM-026-2', 'Bolsa 7,5 kg', 2390, 7.5),
  ('equilibrio-perro-adulto-raza-mediana', NULL::int, 'JM-027-1', 'Bolsa 15 + 3 kg', 3300, 18),
  ('equilibrio-cachorro-raza-mediana', NULL::int, 'JM-028-1', 'Bolsa 15 + 3 kg', 2950, 18),
  ('equilibrio-perro-adulto-todas-las-razas', NULL::int, 'JM-029-1', 'Bolsa 18 kg', 3140, 18),
  ('equilibrio-perro-adulto-raza-grande', NULL::int, 'JM-030-1', 'Bolsa 15 kg', 3140, 15),
  ('equilibrio-perro-adulto-raza-pequena', NULL::int, 'JM-031-1', 'Bolsa 7,5 kg', 1990, 7.5),
  ('equilibrio-cachorro-todas-las-razas', NULL::int, 'JM-032-1', 'Bolsa 18 kg', 3240, 18),
  ('equilibrio-cachorro-raza-grande', NULL::int, 'JM-033-1', 'Bolsa 15 kg', 3240, 15),
  ('equilibrio-cachorro-raza-pequena', NULL::int, 'JM-034-1', 'Bolsa 7,5 kg', 2090, 7.5),
  ('equilibrio-gato-adulto', NULL::int, 'JM-035-1', 'Bolsa 7,5 kg', 2190, 7.5),
  ('equilibrio-gato-castrado', NULL::int, 'JM-036-1', 'Bolsa 7,5 kg', 2290, 7.5),
  ('equilibrio-gatitos', NULL::int, 'JM-037-1', 'Bolsa 7,5 kg', 2340, 7.5),
  ('gran-plus-choice-perro-adulto', NULL::int, 'JM-038-1', 'Bolsa 20 kg', 0, 20),
  ('gran-plus-menu-perro-adulto', NULL::int, 'JM-039-1', 'Bolsa 20 kg', 2490, 20),
  ('gran-plus-gourmet-perro-adulto', NULL::int, 'JM-040-1', 'Bolsa 15 + 1,5 kg', 2640, 16.5),
  ('gran-plus-gourmet-gato-castrado', NULL::int, 'JM-041-1', 'Bolsa 3 kg', 970, 3),
  ('gran-plus-gourmet-gato-castrado', NULL::int, 'JM-041-2', 'Bolsa 10 kg', 0, 10),
  ('gran-plus-galletas-perro', NULL::int, 'JM-042-1', 'Paquete 300 g', 0, 0.3),
  ('matisse-gato-castrado-salmon', NULL::int, 'JM-043-1', 'Bolsa 7,5 kg', 2140, 7.5),
  ('matisse-gato-castrado-pollo', 37, 'JM-044-1', 'Bolsa 7,5 kg', 2140, 7.5),
  ('matisse-gato-castrado-cordero', NULL::int, 'JM-045-1', 'Bolsa 7,5 kg', 2140, 7.5),
  ('max-performance-perro-adulto', NULL::int, 'JM-046-1', 'Bolsa 20 + 2 kg', 2840, 22),
  ('max-mature-perro', NULL::int, 'JM-047-1', 'Bolsa 15 kg', 2840, 15),
  ('max-light-perro', NULL::int, 'JM-048-1', 'Bolsa 15 kg', 2840, 15),
  ('max-carne-perro-adulto', NULL::int, 'JM-049-1', 'Bolsa 20 kg', 2590, 20),
  ('max-carne-cachorro', NULL::int, 'JM-050-1', 'Bolsa 20 kg', 3440, 20),
  ('maxine-perro-adulto', 38, 'JM-051-1', 'Bolsa 21 + 4 kg', 2790, 25),
  ('maxine-cachorro', NULL::int, 'JM-052-1', 'Bolsa 7,5 kg', 1340, 7.5),
  ('maxine-cachorro', NULL::int, 'JM-052-2', 'Bolsa 21 kg', 3190, 21),
  ('maxine-perro-adulto-raza-pequena', NULL::int, 'JM-053-1', 'Bolsa 7,5 kg', 1340, 7.5),
  ('maxine-perro-adulto-raza-pequena', NULL::int, 'JM-053-2', 'Bolsa 21 kg', 3190, 21),
  ('maxine-perro-senior', NULL::int, 'JM-054-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('maxine-perro-senior', NULL::int, 'JM-054-2', 'Bolsa 21 kg', 3190, 21),
  ('maxine-gato-adulto', NULL::int, 'JM-055-1', 'Bolsa 7,5 kg', 1540, 7.5),
  ('maxine-gato-adulto', NULL::int, 'JM-055-2', 'Bolsa 21 kg', 3990, 21),
  ('maxine-gato-castrado', NULL::int, 'JM-056-1', 'Bolsa 7,5 kg', 1640, 7.5),
  ('maxine-gato-castrado', NULL::int, 'JM-056-2', 'Bolsa 21 kg', 4290, 21),
  ('nutrican-perro-adulto', NULL::int, 'JM-057-1', 'Bolsa 20 + 2 kg', 2190, 22),
  ('nutrican-cordero-perro-adulto', NULL::int, 'JM-058-1', 'Bolsa 20 kg', 2840, 20),
  ('nutrican-cachorro', NULL::int, 'JM-059-1', 'Bolsa 8 kg', 0, 8),
  ('nutrican-cachorro', NULL::int, 'JM-059-2', 'Bolsa 13 + 2 kg', 0, 15),
  ('primocao-perro-adulto', NULL::int, 'JM-060-1', 'Bolsa 10,1 kg', 1390, 10.1),
  ('primocao-perro-adulto', NULL::int, 'JM-060-2', 'Bolsa 22 kg', 2290, 22),
  ('primocao-perro-adulto-raza-pequena', NULL::int, 'JM-061-1', 'Bolsa 10,1 kg', 1840, 10.1),
  ('primocao-perro-adulto-raza-pequena', NULL::int, 'JM-061-2', 'Bolsa 20 kg', 2740, 20),
  ('primocao-cachorro', NULL::int, 'JM-062-1', 'Bolsa 10,1 kg', 1740, 10.1),
  ('primocao-cachorro', NULL::int, 'JM-062-2', 'Bolsa 20 kg', 2740, 20),
  ('pro-plan-perro-adulto-raza-mediana', 31, 'JM-063-1', 'Bolsa 15 kg', 3790, 15),
  ('pro-plan-perro-adulto-raza-pequena', NULL::int, 'JM-064-1', 'Bolsa 3 kg', 1240, 3),
  ('pro-plan-perro-adulto-raza-pequena', 32, 'JM-064-2', 'Bolsa 7,5 kg', 2245, 7.5),
  ('pro-plan-cachorro-raza-mediana', 22, 'JM-065-1', 'Bolsa 15 kg', 4190, 15),
  ('pro-plan-cachorro-raza-pequena', 18, 'JM-066-1', 'Bolsa 3 kg', 1440, 3),
  ('pro-plan-cachorro-raza-pequena', 20, 'JM-066-2', 'Bolsa 7,5 kg', 2540, 7.5),
  ('pro-plan-calorias-reducidas-perro', 34, 'JM-067-1', 'Bolsa 12 kg', 3740, 12),
  ('pro-plan-urinary-gato', 33, 'JM-068-1', 'Bolsa 7,5 kg', 3690, 7.5),
  ('royal-canin-maxi-adulto', NULL::int, 'JM-069-1', 'Bolsa 15 kg', 5640, 15),
  ('royal-canin-mini-adulto', NULL::int, 'JM-070-1', 'Bolsa 3 kg', 0, 3),
  ('royal-canin-mini-adulto', NULL::int, 'JM-070-2', 'Bolsa 7,5 kg', 4990, 7.5),
  ('royal-canin-fit-gato-adulto', NULL::int, 'JM-071-1', 'Bolsa 1,5 kg', 0, 1.5),
  ('royal-canin-fit-gato-adulto', NULL::int, 'JM-071-2', 'Bolsa 7,5 kg', 6190, 7.5),
  ('three-cats-super-premium-castrado-pollo', NULL::int, 'JM-072-1', 'Bolsa 10,1 kg', 2640, 10.1),
  ('three-cats-super-premium-castrado-salmon', NULL::int, 'JM-073-1', 'Bolsa 3 kg', 1040, 3),
  ('three-cats-super-premium-castrado-salmon', NULL::int, 'JM-073-2', 'Bolsa 10,1 kg', 2640, 10.1),
  ('three-cats-super-premium-castrado-salmon', NULL::int, 'JM-073-3', 'Bolsa 15 kg', 3690, 15),
  ('three-cats-super-premium-gatitos', NULL::int, 'JM-074-1', 'Bolsa 3 kg', 1040, 3),
  ('three-cats-super-premium-gatitos', NULL::int, 'JM-074-2', 'Bolsa 10,1 kg', 2840, 10.1),
  ('three-cats-original-gato-castrado', NULL::int, 'JM-075-1', 'Bolsa 10,1 kg', 2190, 10.1),
  ('three-cats-original-gato-castrado', NULL::int, 'JM-075-2', 'Bolsa 15 kg', 3090, 15),
  ('three-dogs-super-premium-adulto-raza-mediana-y-grande', NULL::int, 'JM-076-1', 'Bolsa 15 + 2 kg', 2700, 17),
  ('three-dogs-super-premium-adulto-raza-pequena', NULL::int, 'JM-077-1', 'Bolsa 10,1 kg', 2350, 10.1),
  ('three-dogs-super-premium-cachorro', NULL::int, 'JM-078-1', 'Bolsa 15 + 2 kg', 3140, 17),
  ('three-dogs-super-premium-senior', NULL::int, 'JM-079-1', 'Bolsa 15 + 2 kg', 3140, 17),
  ('three-dogs-original-perro-adulto', NULL::int, 'JM-080-1', 'Bolsa 20 + 2 kg', 2340, 22),
  ('three-dogs-original-cachorro', NULL::int, 'JM-081-1', 'Bolsa 15 kg', 2540, 15),
  ('frost-perro-adulto-raza-mediana-y-grande', 40, 'JM-082-1', 'Bolsa 15 + 2 kg', 2840, 17),
  ('frost-perro-adulto-raza-pequena', NULL::int, 'JM-083-1', 'Bolsa 15 kg', 3790, 15),
  ('frost-cachorro-raza-pequena', NULL::int, 'JM-084-1', 'Bolsa 10,1 kg', 2400, 10.1),
  ('frost-perro-senior', NULL::int, 'JM-085-1', 'Bolsa 15 kg', 3540, 15),
  ('frost-perro-light', NULL::int, 'JM-086-1', 'Bolsa 15 kg', 2890, 15),
  ('frost-gato-castrado', 41, 'JM-087-1', 'Bolsa 7,5 + 1 kg', 1990, 8.5),
  ('gemon-perro-adulto', NULL::int, 'JM-088-1', 'Bolsa 20 kg', 3990, 20),
  ('gemon-cachorro', NULL::int, 'JM-089-1', 'Bolsa 20 kg', 4000, 20),
  ('nd-ancestral-perro-adulto-raza-mediana', 1, 'JM-090-1', 'Bolsa 15 kg', 4590, 15),
  ('nd-ancestral-gato-castrado', 6, 'JM-091-1', 'Bolsa 7,5 kg', 3390, 7.5),
  ('hills-perro-adulto-raza-pequena', 36, 'JM-092-1', 'Bolsa 12 kg', 5070, 12),
  ('hills-gato-adulto', 35, 'JM-093-1', 'Bolsa 7,25 kg', 5274, 7.25),
  ('eukanuba-perro-adulto-raza-grande', 39, 'JM-094-1', 'Bolsa 18 kg', 3490, 18),
  ('equilibrio-veterinary-renal', NULL::int, 'JM-095-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('equilibrio-veterinary-urinary', NULL::int, 'JM-096-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('equilibrio-veterinary-intestinal', NULL::int, 'JM-097-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('equilibrio-veterinary-hepatic', NULL::int, 'JM-098-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('equilibrio-veterinary-hipoalergenico', NULL::int, 'JM-099-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('equilibrio-veterinary-obesity-diabetic', NULL::int, 'JM-100-1', 'Bolsa 7,5 kg', 0, 7.5),
  ('max-vita-buffet-perro-raza-pequena', NULL::int, 'JM-101-1', 'Bolsa 8 kg', 0, 8),
  ('max-vita-cachorro', NULL::int, 'JM-102-1', 'Bolsa 20 kg', 0, 20),
  ('cama-wabee-rectangular', NULL::int, 'JM-103-1', '97 x 66 cm', 0, NULL::numeric),
  ('cama-wabee-acolchada', NULL::int, 'JM-104-1', '97 x 66 cm', 0, NULL::numeric),
  ('cama-wabee-redonda', NULL::int, 'JM-105-1', '71 cm', 0, NULL::numeric),
  ('nexgard-combo-gato', 30, 'JM-106-1', 'Pipeta', 0, NULL::numeric);

-- Si algo no coincide con lo que se revisó, corta y no cambia nada
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM carga_p c WHERE c.old_id IS NOT NULL AND NOT EXISTS
      (SELECT 1 FROM public.products p WHERE p.id = c.old_id AND p.slug = c.old_slug)) THEN
    RAISE EXCEPTION 'Un producto existente cambió desde la revisión. No se cargó nada.';
  END IF;
  IF EXISTS (SELECT 1 FROM carga_v c WHERE c.old_id IS NOT NULL AND NOT EXISTS
      (SELECT 1 FROM public.product_variants v WHERE v.id = c.old_id)) THEN
    RAISE EXCEPTION 'Falta una presentación existente. No se cargó nada.';
  END IF;
  IF EXISTS (SELECT 1 FROM carga_p c LEFT JOIN public.brands b ON b.slug = c.brand WHERE b.id IS NULL) THEN
    RAISE EXCEPTION 'Falta una marca. No se cargó nada.';
  END IF;
END $$;

-- Presentaciones y productos de prueba: ocultos, no borrados
INSERT INTO public.products (slug, name, description, category_id, base_price, is_active)
VALUES ('archivo-oculto', 'ARCHIVO (oculto): presentaciones de prueba', 'No publicar.', 1, 0, false);
UPDATE public.product_variants SET stock = 0,
  product_id = (SELECT id FROM public.products WHERE slug = 'archivo-oculto')
WHERE id IN (2, 4, 5, 15);

-- Productos que ya existían (si no hay foto nueva, queda la que tenían)
UPDATE public.products p SET
  slug = c.slug, name = c.name, description = c.description, category_id = c.category_id,
  brand_id = b.id, image_url = COALESCE(c.image_url, p.image_url), media_type = 'image',
  tags = c.tags, sort_order = c.sort_order, updated_at = now()
FROM carga_p c JOIN public.brands b ON b.slug = c.brand
WHERE p.id = c.old_id;

-- Productos nuevos
INSERT INTO public.products (slug, name, description, category_id, brand_id, base_price, image_url, tags, sort_order, is_active)
SELECT c.slug, c.name, c.description, c.category_id, b.id, 0, c.image_url, c.tags, c.sort_order, true
FROM carga_p c JOIN public.brands b ON b.slug = c.brand
WHERE c.old_id IS NULL
ORDER BY c.sort_order;

-- Presentaciones
UPDATE public.product_variants v SET
  product_id = p.id, sku = c.sku, name = c.name, price = c.price, weight_kg = c.weight_kg,
  image_url = NULL, media_type = 'image', attributes = NULL, updated_at = now()
FROM carga_v c JOIN public.products p ON p.slug = c.slug
WHERE v.id = c.old_id;

INSERT INTO public.product_variants (product_id, sku, name, price, stock, weight_kg)
SELECT p.id, c.sku, c.name, c.price, 10, c.weight_kg
FROM carga_v c JOIN public.products p ON p.slug = c.slug
WHERE c.old_id IS NULL
ORDER BY c.sku;

UPDATE public.products p SET base_price = m.price
FROM (SELECT product_id, COALESCE(MIN(price) FILTER (WHERE price > 0), 0) AS price FROM public.product_variants GROUP BY product_id) m
WHERE m.product_id = p.id AND p.slug IN (SELECT slug FROM carga_p);

-- Sin descuento de primera compra
UPDATE public.settings SET value = 'false' WHERE key = 'welcome_discount_enabled';

-- Control final: tiene que quedar exactamente lo cargado
DO $$
BEGIN
  -- Los productos sin ninguna presentación no se ven en la tienda: no se cuentan
  IF (SELECT count(*) FROM public.products p WHERE p.is_active
      AND EXISTS (SELECT 1 FROM public.product_variants v WHERE v.product_id = p.id)) <> 106 THEN
    RAISE EXCEPTION 'La cantidad de productos visibles no coincide. No se cargó nada. Sobran: %',
      (SELECT string_agg(p.id || ' ' || p.name, ' | ') FROM public.products p WHERE p.is_active
        AND EXISTS (SELECT 1 FROM public.product_variants v WHERE v.product_id = p.id)
        AND p.slug NOT IN (SELECT slug FROM carga_p));
  END IF;
  IF (SELECT count(*) FROM public.product_variants v JOIN public.products p ON p.id = v.product_id
      JOIN carga_v c ON c.sku = v.sku AND c.slug = p.slug AND c.price = v.price
      WHERE p.is_active) <> 137 THEN
    RAISE EXCEPTION 'Las presentaciones no coinciden. No se cargó nada.';
  END IF;
END $$;

COMMIT;

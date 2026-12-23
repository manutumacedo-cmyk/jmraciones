-- ============================================================================
-- Migration 013: Equilíbrio Light 15 kg existía sin ninguna presentación, así
-- que no se veía en la tienda. Aplicada en producción el 2026-12-23.
-- ============================================================================
UPDATE public.products SET name='Equilíbrio perro light, todas las razas', description='Alimento seco Super Premium light para perros adultos de todas las razas.', brand_id=(SELECT id FROM public.brands WHERE slug='equilibrio'), base_price=3340, tags=ARRAY['Perro','Light'], sort_order=(SELECT sort_order-5 FROM public.products WHERE slug='equilibrio-cachorro-todas-las-razas'), updated_at=now()
WHERE id=9 AND slug='equilibrio-perros-light-razas-medias' AND NOT EXISTS (SELECT 1 FROM public.product_variants WHERE product_id=9);
INSERT INTO public.product_variants (product_id, sku, name, price, stock, weight_kg)
SELECT 9,'JM-107-1','Bolsa 15 kg',3340,10,15 WHERE NOT EXISTS (SELECT 1 FROM public.product_variants WHERE product_id=9);

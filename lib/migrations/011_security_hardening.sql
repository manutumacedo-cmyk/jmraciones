-- ============================================================================
-- Migration 011: cerrar permisos de la base
--
-- Antes de esto, cualquier cliente registrado podía (llamando directo a la API
-- de Supabase) volverse admin, cambiar precios, cambiar la cuenta bancaria de
-- /admin/settings o crear pedidos "pagados". Además cost_price era público.
--
-- Regla nueva: desde el navegador solo se LEE. Todas las escrituras pasan por
-- el servidor (service_role), que ya valida. Excepción: user_addresses, donde
-- cada cliente maneja las suyas.
--
-- Correr DESPUÉS de publicar el código que usa PUBLIC_VARIANT_COLUMNS: el
-- código anterior pide product_variants(*) y dejaría de mostrar el catálogo.
-- No borra ni modifica datos. Se puede correr más de una vez.
-- ============================================================================

BEGIN;

-- SECURITY DEFINER: lee users sin pasar por sus policies. La versión anterior
-- consultaba users desde una policy de users (recursión infinita).
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- 1. Solo lectura desde el navegador, y borrar las policies viejas
DO $$
DECLARE
  t TEXT;
  p RECORD;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'categories', 'brands', 'attributes', 'attribute_values',
    'products', 'product_variants', 'carts', 'orders', 'order_items',
    'order_status_history', 'discounts', 'settings', 'banners'
  ] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    FOR p IN SELECT policyname FROM pg_policies
             WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
  END LOOP;

  -- 2. Catálogo: lo puede leer cualquiera
  FOREACH t IN ARRAY ARRAY['categories', 'brands', 'attributes', 'attribute_values'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
    EXECUTE format('CREATE POLICY "Public read" ON public.%I FOR SELECT USING (true)', t);
  END LOOP;

  IF to_regclass('public.banners') IS NOT NULL THEN
    GRANT SELECT ON public.banners TO anon, authenticated;
    CREATE POLICY "Public read active" ON public.banners
      FOR SELECT USING (is_active = true);
  END IF;
END $$;

GRANT SELECT ON public.products TO anon, authenticated;
CREATE POLICY "Public read active" ON public.products
  FOR SELECT USING (is_active = true);

-- Todas las columnas menos cost_price. Si más adelante se agrega una columna
-- que deba verse en la tienda, hay que darle GRANT SELECT acá también.
GRANT SELECT (
  id, product_id, sku, name, price, stock, weight_kg, image_url, media_type,
  attributes, created_at, updated_at
) ON public.product_variants TO anon, authenticated;
CREATE POLICY "Public read" ON public.product_variants
  FOR SELECT USING (true);

-- 3. Datos de clientes: cada uno ve lo suyo, el admin ve todo
GRANT SELECT ON public.users, public.orders, public.order_items,
  public.order_status_history TO authenticated;

CREATE POLICY "Own row or admin" ON public.users
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Own orders or admin" ON public.orders
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Own order items or admin" ON public.order_items
  FOR SELECT TO authenticated USING (
    public.is_admin()
    OR order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );
CREATE POLICY "Own order history or admin" ON public.order_status_history
  FOR SELECT TO authenticated USING (
    public.is_admin()
    OR order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

-- settings (cuenta bancaria), carts y discounts: sin acceso desde el navegador.

COMMIT;

-- Control: acá tiene que aparecer SOLO la cuenta del dueño.
SELECT email, role, created_at FROM public.users WHERE role = 'admin';

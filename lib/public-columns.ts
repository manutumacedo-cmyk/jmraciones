/**
 * Columnas de product_variants que puede ver cualquier visitante. Nunca usar
 * "*" en rutas públicas: incluiría cost_price (lo que te cuesta el producto).
 * La migración 011 además bloquea esa columna en la base.
 */
export const PUBLIC_VARIANT_COLUMNS =
  "id, product_id, sku, name, price, stock, weight_kg, image_url, media_type, attributes, created_at, updated_at" as const;

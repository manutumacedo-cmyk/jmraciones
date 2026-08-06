/**
 * Helpers del alta de producto (/admin/products/new).
 *
 * Criterio: el dueño escribe el nombre y el precio; todo lo técnico
 * (slug de la URL, SKU de la ración) se deriva solo. Son funciones puras
 * para poder testearlas sin navegador.
 */

import { slugify } from "@/lib/utils";

/** Largo máximo del slug de producto en la base (products.slug VARCHAR(100)). */
const SLUG_MAX = 100;
/** Largo máximo del SKU en la base (product_variants.sku VARCHAR(50)). */
const SKU_MAX = 50;

/**
 * Slug único para la URL del producto. Si el nombre ya está usado agrega
 * un sufijo numérico (`racion-perro-2`) en vez de fallar con un error de
 * clave duplicada que el dueño no puede interpretar.
 */
export function uniqueProductSlug(name: string, usedSlugs: string[]): string {
  const base = slugify(name).slice(0, SLUG_MAX) || "producto";
  const used = new Set(usedSlugs);
  if (!used.has(base)) return base;

  for (let n = 2; n < 1000; n++) {
    const suffix = `-${n}`;
    const candidate = base.slice(0, SLUG_MAX - suffix.length) + suffix;
    if (!used.has(candidate)) return candidate;
  }
  return `${base.slice(0, SLUG_MAX - 14)}-${Date.now().toString(36)}`;
}

/**
 * SKU derivado del producto y de la presentación ("Bolsa 15 kg" →
 * `RACION-PERRO-BOLSA-15-KG`). Recorta la parte del producto, no la de la
 * presentación, para que dos raciones del mismo producto no queden iguales.
 */
export function buildSku(productSlug: string, variantName: string): string {
  const variantPart = slugify(variantName).slice(0, SKU_MAX - 2);
  const room = SKU_MAX - variantPart.length - 1;
  const productPart = slugify(productSlug).slice(0, Math.max(room, 0));

  const sku = [productPart, variantPart].filter(Boolean).join("-");
  return (sku || "sku").toUpperCase();
}

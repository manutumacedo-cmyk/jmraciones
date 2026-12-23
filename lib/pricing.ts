/**
 * Precio efectivo de venta cuando el producto tiene un descuento activo
 * (products.discount_percent). Único punto de cálculo — lo usan tanto el
 * catálogo público (para mostrar el precio tachado) como el checkout (para
 * cobrar el precio real).
 */

/**
 * Una presentación con precio 0 se muestra como "Consultar precio" y solo se
 * pide por WhatsApp. El servidor además rechaza pedidos con precio 0.
 */
export function hasPrice(variant: { price: number }): boolean {
  return variant.price > 0;
}

/** Precios a la vista de un producto; vacío si todo es "Consultar precio". */
export function visiblePrices(variants: { price: number }[]): number[] {
  return variants.filter(hasPrice).map((v) => v.price);
}

export function getDiscountedPrice(price: number, discountPercent?: number | null): number {
  if (!discountPercent || discountPercent <= 0) return price;
  return Math.round(price * (1 - discountPercent / 100));
}

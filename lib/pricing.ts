/**
 * Precio efectivo de venta cuando el producto tiene un descuento activo
 * (products.discount_percent). Único punto de cálculo — lo usan tanto el
 * catálogo público (para mostrar el precio tachado) como el checkout (para
 * cobrar el precio real).
 */

export function getDiscountedPrice(price: number, discountPercent?: number | null): number {
  if (!discountPercent || discountPercent <= 0) return price;
  return Math.round(price * (1 - discountPercent / 100));
}

/**
 * Cálculos de margen de ganancia para raciones (precio de venta vs. precio
 * de compra/costo). Usado en el editor de variantes y en el dashboard.
 */

/**
 * Margen sobre el precio de venta: qué % del precio final es ganancia.
 * Ej: cuesta $60, se vende a $100 → margen 40%.
 */
export function calculateMarginPercent(price: number, costPrice: number): number | null {
  if (!price || price <= 0) return null;
  return ((price - costPrice) / price) * 100;
}

/**
 * Precio de venta sugerido para alcanzar un margen objetivo sobre el precio
 * de venta. Ej: costo $60, margen objetivo 40% → sugerido $100.
 */
export function suggestedPriceForMargin(costPrice: number, targetMarginPercent: number): number | null {
  if (costPrice <= 0 || targetMarginPercent >= 100) return null;
  return costPrice / (1 - targetMarginPercent / 100);
}

export function calculateProfit(price: number, costPrice: number, quantity = 1): number {
  return (price - costPrice) * quantity;
}

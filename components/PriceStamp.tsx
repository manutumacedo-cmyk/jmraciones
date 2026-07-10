/**
 * PriceStamp — Sello circular con precio o descuento
 * Componente reutilizable para mostrar precio en tarjetas
 */

interface PriceStampProps {
  price: number;
  discountPercent?: number;
  originalPrice?: number;
}

export function PriceStamp({
  price,
  discountPercent,
  originalPrice,
}: PriceStampProps) {
  const formattedPrice = price.toLocaleString("es-UY", {
    style: "currency",
    currency: "UYU",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  if (discountPercent && originalPrice) {
    return (
      <div className="flex items-center gap-2">
        <div className="relative inline-flex">
          <div className="absolute -top-1 -right-1 bg-marigold-500 text-forest-900 text-xs font-black rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
            -{discountPercent}%
          </div>
          <div className="font-mono text-sm text-ink-500 line-through">
            ${originalPrice.toLocaleString()}
          </div>
        </div>
        <div className="font-mono text-lg font-bold text-lime-500">
          {formattedPrice}
        </div>
      </div>
    );
  }

  return (
    <div className="font-mono text-lg font-bold text-lime-500">
      {formattedPrice}
    </div>
  );
}

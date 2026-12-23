/**
 * PriceStamp — precio con o sin descuento.
 * Con descuento: precio anterior tachado en rojo + precio nuevo destacado.
 * El % de descuento se muestra aparte, como badge sobre la imagen del
 * producto (no acá) para no duplicar la información.
 */

import { formatCurrency } from "@/lib/utils";

interface PriceStampProps {
  price: number;
  discountPercent?: number | null;
  originalPrice?: number;
}

export function PriceStamp({
  price,
  discountPercent,
  originalPrice,
}: PriceStampProps) {
  const formattedPrice = formatCurrency(price);

  if (discountPercent && originalPrice) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <div className="text-sm text-danger line-through">
          {formatCurrency(originalPrice)}
        </div>
        <div className="font-extrabold text-xl sm:text-2xl tracking-tight text-forest-900">
          {formattedPrice}
        </div>
      </div>
    );
  }

  return (
    <div className="font-extrabold text-xl sm:text-2xl tracking-tight text-forest-900">
      {formattedPrice}
    </div>
  );
}

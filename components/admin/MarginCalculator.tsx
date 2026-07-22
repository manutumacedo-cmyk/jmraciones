/**
 * MarginCalculator — dado el precio de costo y el precio de venta, muestra
 * el margen actual; y dado un margen objetivo, sugiere el precio de venta.
 * Se usa dentro de VariantRow / NewVariantForm.
 */

"use client";

import { useState } from "react";
import { calculateMarginPercent, suggestedPriceForMargin } from "@/lib/margin";
import { formatCurrency } from "@/lib/utils";

interface MarginCalculatorProps {
  price: number;
  costPrice: number | null | undefined;
  onApplyPrice?: (price: number) => void;
}

export function MarginCalculator({ price, costPrice, onApplyPrice }: MarginCalculatorProps) {
  const [targetMargin, setTargetMargin] = useState("30");

  if (!costPrice || costPrice <= 0) {
    return (
      <p className="text-xs text-gray-500">
        Cargá el precio de compra para ver el margen de ganancia.
      </p>
    );
  }

  const currentMargin = calculateMarginPercent(price, costPrice);
  const suggested = suggestedPriceForMargin(costPrice, Number(targetMargin) || 0);

  return (
    <div className="rounded-md bg-gray-50 border border-gray-200 p-2 space-y-1.5">
      {currentMargin !== null && (
        <p className={`text-xs font-semibold ${currentMargin < 0 ? "text-red-600" : "text-green-700"}`}>
          Margen actual: {currentMargin.toFixed(1)}%
          {currentMargin < 0 && " (vendiendo con pérdida)"}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-600">Margen objetivo</span>
        <input
          type="number"
          value={targetMargin}
          onChange={(e) => setTargetMargin(e.target.value)}
          className="w-16 px-1.5 py-1 border border-gray-300 rounded text-xs"
        />
        <span className="text-xs text-gray-600">%</span>
        {suggested !== null && (
          <span className="text-xs text-gray-700">
            → precio sugerido <strong>{formatCurrency(suggested)}</strong>
          </span>
        )}
        {suggested !== null && onApplyPrice && (
          <button
            type="button"
            onClick={() => onApplyPrice(Math.round(suggested))}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Usar
          </button>
        )}
      </div>
    </div>
  );
}

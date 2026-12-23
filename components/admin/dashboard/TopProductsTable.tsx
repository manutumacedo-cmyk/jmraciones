/**
 * Top Products — Productos más vendidos del período (por ingresos).
 */

import { formatCurrency } from "@/lib/utils";
import type { TopProduct } from "@/lib/admin-utils/statistics";

interface TopProductsTableProps {
  products: TopProduct[];
}

export function TopProductsTable({ products }: TopProductsTableProps) {
  if (products.length === 0) {
    return (
      <p className="text-sm text-ink-500 py-8 text-center">
        Sin ventas en el período
      </p>
    );
  }

  return (
    <ul className="divide-y divide-ink-200/60">
      {products.map((product, i) => (
        <li key={product.name} className="flex items-center gap-3 py-3">
          <span className="w-6 h-6 rounded-full bg-cream-100 text-forest-700 text-xs font-semibold flex items-center justify-center shrink-0">
            {i + 1}
          </span>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt=""
              className="w-9 h-9 rounded-sm object-cover border border-ink-200 shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded-sm bg-cream-50 border border-ink-200 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink-900 truncate">
              {product.name}
            </p>
            <p className="text-xs text-ink-500">
              {product.units} {product.units === 1 ? "unidad" : "unidades"}
            </p>
          </div>
          <p className="text-sm font-semibold text-ink-900 tabular-nums">
            {formatCurrency(product.revenue)}
          </p>
        </li>
      ))}
    </ul>
  );
}

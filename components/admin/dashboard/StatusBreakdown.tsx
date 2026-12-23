/**
 * Status Breakdown — Órdenes del período por estado (barras horizontales
 * con etiqueta + cantidad; el color nunca va solo).
 */

import { STATUS_CONFIG } from "@/components/StatusBadge";
import type { OrderStatus } from "@/lib/types";
import type { StatusCount } from "@/lib/admin-utils/statistics";

const BAR_COLORS: Record<OrderStatus, string> = {
  pending_payment: "bg-marigold-500",
  confirmed: "bg-forest-600",
  paid: "bg-success",
  shipped: "bg-forest-700",
  delivered: "bg-forest-900",
  cancelled: "bg-ink-200",
};

interface StatusBreakdownProps {
  breakdown: StatusCount[];
}

export function StatusBreakdown({ breakdown }: StatusBreakdownProps) {
  const total = breakdown.reduce((sum, s) => sum + s.count, 0);

  if (total === 0) {
    return (
      <p className="text-sm text-ink-500 py-8 text-center">
        Sin órdenes en el período
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {breakdown.map(({ status, count }) => {
        const config = STATUS_CONFIG[status as OrderStatus];
        const pct = Math.round((count / total) * 100);
        return (
          <li key={status}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-ink-900">
                {config?.label || status}
              </span>
              <span className="text-ink-500">
                {count} · {pct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-cream-50 border border-ink-200/60 overflow-hidden">
              <div
                className={`h-full rounded-full ${BAR_COLORS[status as OrderStatus] || "bg-ink-500"}`}
                style={{ width: `${Math.max(pct, 2)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

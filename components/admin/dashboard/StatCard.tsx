/**
 * Stat Card — KPI del dashboard con delta vs período anterior.
 */

import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Valor actual y anterior para calcular el delta. Omitir si no aplica. */
  delta?: { current: number; previous: number };
  deltaLabel?: string;
  note?: string;
}

function DeltaBadge({
  current,
  previous,
  deltaLabel,
}: {
  current: number;
  previous: number;
  deltaLabel?: string;
}) {
  if (previous === 0 && current === 0) return null;

  const pct =
    previous === 0 ? null : Math.round(((current - previous) / previous) * 100);
  const isUp = current > previous;
  const isFlat = current === previous;

  const Icon = isFlat ? Minus : isUp ? TrendingUp : TrendingDown;
  const tone = isFlat
    ? "text-ink-500 bg-ink-200/40"
    : isUp
      ? "text-success bg-lime-100"
      : "text-danger bg-danger/10";

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-500">
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${tone}`}
      >
        <Icon size={12} aria-hidden />
        {pct === null ? "Nuevo" : `${pct > 0 ? "+" : ""}${pct}%`}
      </span>
      {deltaLabel}
    </span>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  deltaLabel,
  note,
}: StatCardProps) {
  return (
    <div className="bg-card rounded-md shadow-card border border-ink-200 p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-500">{label}</p>
        <span className="w-9 h-9 rounded-md bg-lime-100 text-forest-700 flex items-center justify-center">
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
      {delta && <DeltaBadge {...delta} deltaLabel={deltaLabel} />}
      {note && <p className="text-xs text-marigold-600">{note}</p>}
    </div>
  );
}

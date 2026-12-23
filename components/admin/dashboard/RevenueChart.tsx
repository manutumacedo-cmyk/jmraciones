/**
 * Revenue Chart — Serie diaria de ingresos (área + línea SVG, sin deps).
 * Crosshair + tooltip al pasar el mouse; ticks redondeados en Y.
 */

"use client";

import { useMemo, useRef, useState } from "react";
import { formatCurrency } from "@/lib/utils";
import type { DailyRevenuePoint } from "@/lib/admin-utils/statistics";

interface RevenueChartProps {
  data: DailyRevenuePoint[];
}

const W = 720;
const H = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 56 };

const LINE_COLOR = "#2A4F2E"; // forest-600
const AREA_OPACITY = 0.1;

/** Techo "limpio" para el eje Y (1 / 2 / 5 x 10^n). */
function niceCeil(max: number): number {
  if (max <= 0) return 1000;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  for (const m of [1, 2, 5, 10]) {
    if (m * pow >= max) return m * pow;
  }
  return 10 * pow;
}

function formatTick(value: number): string {
  if (value >= 1000) return `${(value / 1000).toLocaleString("es-UY")}k`;
  return value.toLocaleString("es-UY");
}

function formatDate(iso: string): string {
  const [, month, day] = iso.split("-");
  return `${day}/${month}`;
}

export function RevenueChart({ data }: RevenueChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const { points, yMax, xTicks } = useMemo(() => {
    const yMax = niceCeil(Math.max(...data.map((d) => d.revenue), 0));
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const step = data.length > 1 ? innerW / (data.length - 1) : innerW;

    const points = data.map((d, i) => ({
      ...d,
      x: PAD.left + i * step,
      y: PAD.top + innerH - (d.revenue / yMax) * innerH,
    }));

    // ~5 fechas en el eje X
    const every = Math.max(1, Math.round(data.length / 5));
    const xTicks = points.filter(
      (_, i) => i % every === 0 || i === data.length - 1
    );

    return { points, yMax, xTicks };
  }, [data]);

  if (data.length === 0) {
    return (
      <p className="text-sm text-ink-500 py-12 text-center">
        Sin ventas en el período
      </p>
    );
  }

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");
  const baseline = H - PAD.bottom;
  const areaPath = `${linePath} L${points[points.length - 1].x},${baseline} L${points[0].x},${baseline} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
    value: yMax * f,
    y: PAD.top + (H - PAD.top - PAD.bottom) * (1 - f),
  }));

  const hover = hoverIdx !== null ? points[hoverIdx] : null;

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let nearest = 0;
    let best = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(p.x - x);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    setHoverIdx(nearest);
  }

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label="Ingresos diarios de los últimos 30 días"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Gridlines horizontales (hairline, recesivas) */}
        {yTicks.map((t) => (
          <g key={t.y}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={t.y}
              y2={t.y}
              stroke="#DCE0D4"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={t.y + 4}
              textAnchor="end"
              fontSize={11}
              fill="#5C6355"
            >
              {formatTick(t.value)}
            </text>
          </g>
        ))}

        {/* Fechas eje X */}
        {xTicks.map((p) => (
          <text
            key={p.date}
            x={p.x}
            y={H - 8}
            textAnchor="middle"
            fontSize={11}
            fill="#5C6355"
          >
            {formatDate(p.date)}
          </text>
        ))}

        {/* Área + línea */}
        <path d={areaPath} fill={LINE_COLOR} opacity={AREA_OPACITY} />
        <path
          d={linePath}
          fill="none"
          stroke={LINE_COLOR}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Crosshair + punto activo */}
        {hover && (
          <g>
            <line
              x1={hover.x}
              x2={hover.x}
              y1={PAD.top}
              y2={baseline}
              stroke="#5C6355"
              strokeWidth={1}
            />
            <circle
              cx={hover.x}
              cy={hover.y}
              r={5}
              fill={LINE_COLOR}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </g>
        )}
      </svg>

      {/* Tooltip */}
      {hover && (
        <div
          className="absolute pointer-events-none bg-forest-900 text-white text-xs rounded-sm px-3 py-2 shadow-card-hover -translate-x-1/2 whitespace-nowrap"
          style={{
            left: `${(hover.x / W) * 100}%`,
            top: `${(Math.max(hover.y - 8, 24) / H) * 100}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <p className="font-semibold">{formatDate(hover.date)}</p>
          <p>{formatCurrency(hover.revenue)}</p>
          <p className="text-cream-50">
            {hover.orders} {hover.orders === 1 ? "orden" : "órdenes"}
          </p>
        </div>
      )}
    </div>
  );
}

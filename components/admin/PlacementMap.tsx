/**
 * PlacementMap — Mapa de ubicaciones de banners: muestra cuántas promociones
 * hay activas en cada lugar de la web y cuáles están vacías, y permite
 * filtrar la lista o empezar a cargar directo en un lugar concreto.
 */

import { CheckCircle2, CircleDashed, Plus } from "lucide-react";
import {
  PLACEMENT_LABELS,
  PLACEMENT_GROUPS,
  PLACEMENT_HINTS,
} from "@/lib/banner-placements";
import type { Banner } from "@/components/admin/BannerListItem";

interface PlacementMapProps {
  banners: Banner[];
  value: string;
  onChange: (placement: string) => void;
  onAddTo: (placement: string) => void;
}

export function PlacementMap({
  banners,
  value,
  onChange,
  onAddTo,
}: PlacementMapProps) {
  return (
    <div className="bg-card rounded-md shadow-card border border-ink-200 p-5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-base font-semibold text-ink-900">
          Dónde se muestran
        </h2>
        <button
          onClick={() => onChange("all")}
          className={`text-sm font-medium ${
            value === "all"
              ? "text-ink-500"
              : "text-forest-700 hover:text-forest-900"
          }`}
        >
          Ver todas ({banners.length})
        </button>
      </div>
      <p className="text-sm text-ink-500 mb-4">
        Los lugares vacíos muestran una pieza de marca por defecto. Cargá una
        imagen o video para reemplazarla.
      </p>

      <div className="space-y-5">
        {PLACEMENT_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-2">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.placements.map((placement) => {
                const count = banners.filter(
                  (b) => b.placement === placement && b.is_active
                ).length;
                const isSelected = value === placement;
                return (
                  <li
                    key={placement}
                    className={`flex items-start gap-2 rounded-md px-2 py-2 transition-colors ${
                      isSelected ? "bg-lime-100" : "hover:bg-cream-50"
                    }`}
                  >
                    {count > 0 ? (
                      <CheckCircle2
                        size={16}
                        className="text-success mt-0.5 shrink-0"
                        aria-hidden
                      />
                    ) : (
                      <CircleDashed
                        size={16}
                        className="text-ink-500/60 mt-0.5 shrink-0"
                        aria-hidden
                      />
                    )}

                    <button
                      onClick={() => onChange(isSelected ? "all" : placement)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <span className="block text-sm font-medium text-ink-900">
                        {PLACEMENT_LABELS[placement] ?? placement}
                      </span>
                      <span className="block text-xs text-ink-500">
                        {count > 0
                          ? `${count} ${count === 1 ? "activa" : "activas"}`
                          : "Vacío"}
                        {PLACEMENT_HINTS[placement]
                          ? ` · ${PLACEMENT_HINTS[placement]}`
                          : ""}
                      </span>
                    </button>

                    <button
                      onClick={() => onAddTo(placement)}
                      title={`Cargar en ${PLACEMENT_LABELS[placement] ?? placement}`}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900 px-2 py-1 rounded hover:bg-lime-100"
                    >
                      <Plus size={14} aria-hidden />
                      Cargar
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

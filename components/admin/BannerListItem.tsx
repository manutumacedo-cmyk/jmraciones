/**
 * BannerListItem — una fila de la lista de promociones: preview, badges, y
 * acciones (mostrar/ocultar, editar, eliminar).
 */

import { Video } from "lucide-react";
import { PLACEMENT_LABELS } from "@/lib/banner-placements";

export interface Banner {
  id: number;
  image_url: string;
  media_type: "image" | "video";
  placement: string;
  title: string | null;
  subtitle: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
}

interface BannerListItemProps {
  banner: Banner;
  onToggleActive: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function BannerListItem({
  banner,
  onToggleActive,
  onEdit,
  onDelete,
}: BannerListItemProps) {
  return (
    <div className="bg-card rounded-md shadow-card border border-ink-200 p-4 flex flex-col sm:flex-row gap-4">
      <div className="w-full sm:w-36 shrink-0 rounded-md overflow-hidden border border-ink-200 bg-cream-50">
        {banner.media_type === "video" ? (
          <video
            src={banner.image_url}
            muted
            className="w-full h-28 sm:h-20 object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={banner.image_url}
            alt=""
            className="w-full h-28 sm:h-20 object-cover"
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h3 className="font-semibold text-ink-900">
            {banner.title || "(sin título)"}
          </h3>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              banner.is_active
                ? "bg-lime-100 text-success"
                : "bg-ink-200/50 text-ink-500"
            }`}
          >
            {banner.is_active ? "Visible" : "Oculta"}
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cream-50 border border-ink-200 text-forest-700">
            {PLACEMENT_LABELS[banner.placement] ?? banner.placement}
          </span>
          {banner.media_type === "video" && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-marigold-500/15 text-marigold-600">
              <Video size={12} aria-hidden />
              Video
            </span>
          )}
        </div>
        {banner.subtitle && (
          <p className="text-sm text-ink-500">{banner.subtitle}</p>
        )}
        <p className="text-xs text-ink-500 mt-1">Orden: {banner.sort_order}</p>
      </div>

      <div className="flex flex-row sm:flex-col gap-4 sm:gap-2 sm:text-right">
        <button
          onClick={onToggleActive}
          className="text-sm font-semibold text-forest-700 hover:text-forest-900"
        >
          {banner.is_active ? "Ocultar" : "Mostrar"}
        </button>
        <button
          onClick={onEdit}
          className="text-sm font-semibold text-forest-700 hover:text-forest-900"
        >
          Editar
        </button>
        <button
          onClick={onDelete}
          className="text-sm font-semibold text-danger hover:underline"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}

/**
 * BannerListItem — una fila de la lista de banners: preview, badges, y
 * acciones (activar/desactivar, editar, eliminar).
 */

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

export function BannerListItem({ banner, onToggleActive, onEdit, onDelete }: BannerListItemProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row gap-4">
      {banner.media_type === "video" ? (
        <video
          src={banner.image_url}
          muted
          className="w-full sm:w-32 h-32 sm:h-20 object-cover rounded-lg flex-shrink-0"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={banner.image_url}
          alt=""
          className="w-full sm:w-32 h-32 sm:h-20 object-cover rounded-lg flex-shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-gray-900">{banner.title || "(sin título)"}</h3>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${
              banner.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
            }`}
          >
            {banner.is_active ? "Activo" : "Inactivo"}
          </span>
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
            {PLACEMENT_LABELS[banner.placement] ?? banner.placement}
          </span>
          {banner.media_type === "video" && (
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              Video
            </span>
          )}
        </div>
        {banner.subtitle && <p className="text-sm text-gray-600">{banner.subtitle}</p>}
        <p className="text-xs text-gray-500 mt-1">Orden: {banner.sort_order}</p>
      </div>
      <div className="flex flex-row sm:flex-col gap-4 sm:gap-2">
        <button onClick={onToggleActive} className="text-amber-700 hover:underline text-sm font-semibold">
          {banner.is_active ? "Desactivar" : "Activar"}
        </button>
        <button onClick={onEdit} className="text-blue-600 hover:underline text-sm font-semibold">
          Editar
        </button>
        <button onClick={onDelete} className="text-red-600 hover:underline text-sm font-semibold">
          Eliminar
        </button>
      </div>
    </div>
  );
}

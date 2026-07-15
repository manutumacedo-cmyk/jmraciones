/**
 * BannerPlacementFilter — filtra la lista de banners por ubicación, mostrando
 * cuántos banners hay en cada una.
 */

import { PLACEMENT_LABELS } from "@/lib/banner-placements";
import type { Banner } from "@/components/admin/BannerListItem";

interface BannerPlacementFilterProps {
  banners: Banner[];
  value: string;
  onChange: (placement: string) => void;
}

export function BannerPlacementFilter({ banners, value, onChange }: BannerPlacementFilterProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por ubicación</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="all">Todas las ubicaciones ({banners.length})</option>
        {Object.entries(PLACEMENT_LABELS).map(([placementValue, labelText]) => (
          <option key={placementValue} value={placementValue}>
            {labelText} ({banners.filter((b) => b.placement === placementValue).length})
          </option>
        ))}
      </select>
    </div>
  );
}

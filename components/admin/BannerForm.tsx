/**
 * BannerForm — alta/edición de un banner (imagen, ubicación, texto, orden, activo).
 */

import { ImageUploader } from "@/components/admin/ImageUploader";
import { PLACEMENT_LABELS, PLACEMENT_ASPECT_RATIOS } from "@/lib/banner-placements";

export interface BannerFormValues {
  image_url: string;
  media_type: "image" | "video";
  placement: string;
  title: string;
  subtitle: string;
  link_url: string;
  sort_order: number;
  is_active: boolean;
}

interface BannerFormProps {
  form: BannerFormValues;
  onChange: (patch: Partial<BannerFormValues>) => void;
  isEditing: boolean;
  isSaving: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

export function BannerForm({ form, onChange, isEditing, isSaving, onSubmit, onCancel }: BannerFormProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <h2 className="text-lg font-bold text-gray-900 mb-4">
        {isEditing ? "Editar Banner" : "Nuevo Banner"}
      </h2>

      <div className="space-y-4">
        <ImageUploader
          bucket="banners"
          value={form.image_url}
          mediaType={form.media_type}
          allowVideo
          aspectRatio={PLACEMENT_ASPECT_RATIOS[form.placement]}
          onUploaded={(url, mediaType) => onChange({ image_url: url, media_type: mediaType })}
          label="Imagen o video"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ubicación en la página
          </label>
          <select
            value={form.placement}
            onChange={(e) => onChange({ placement: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.entries(PLACEMENT_LABELS).map(([value, labelText]) => (
              <option key={value} value={value}>
                {labelText}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Subtítulo</label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Link (opcional)</label>
          <input
            type="text"
            value={form.link_url}
            onChange={(e) => onChange({ link_url: e.target.value })}
            placeholder="/catalog"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Orden</label>
          <input
            type="number"
            value={form.sort_order}
            onChange={(e) => onChange({ sort_order: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            checked={form.is_active}
            onChange={(e) => onChange({ is_active: e.target.checked })}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="is_active" className="ml-3 text-sm font-medium text-gray-700">
            Activo
          </label>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onSubmit}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isSaving ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
          </button>
          {isEditing && (
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

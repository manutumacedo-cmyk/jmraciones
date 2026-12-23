/**
 * BannerForm — alta/edición de una promoción (imagen o video, ubicación,
 * texto, orden, activo).
 */

import { ImageUploader } from "@/components/admin/ImageUploader";
import {
  PLACEMENT_LABELS,
  PLACEMENT_ASPECT_RATIOS,
  PLACEMENT_HINTS,
  PLACEMENT_GROUPS,
} from "@/lib/banner-placements";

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

const inputClass =
  "w-full px-3 py-2 border border-ink-200 rounded-md bg-white text-ink-900 focus:outline-none focus:ring-2 focus:ring-forest-700 focus:border-transparent";
const labelClass = "block text-sm font-medium text-ink-900 mb-2";

export function BannerForm({
  form,
  onChange,
  isEditing,
  isSaving,
  onSubmit,
  onCancel,
}: BannerFormProps) {
  return (
    <div className="bg-card rounded-md shadow-card p-5 border border-ink-200">
      <h2 className="text-base font-semibold text-ink-900 mb-4">
        {isEditing ? "Editar promoción" : "Nueva promoción"}
      </h2>

      <div className="space-y-4">
        <ImageUploader
          bucket="banners"
          value={form.image_url}
          mediaType={form.media_type}
          allowVideo
          aspectRatio={PLACEMENT_ASPECT_RATIOS[form.placement]}
          onUploaded={(url, mediaType) =>
            onChange({ image_url: url, media_type: mediaType })
          }
          label="Imagen o video"
        />

        <div>
          <label htmlFor="placement" className={labelClass}>
            Dónde se muestra
          </label>
          <select
            id="placement"
            value={form.placement}
            onChange={(e) => onChange({ placement: e.target.value })}
            className={inputClass}
          >
            {PLACEMENT_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.placements.map((placement) => (
                  <option key={placement} value={placement}>
                    {PLACEMENT_LABELS[placement] ?? placement}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {PLACEMENT_HINTS[form.placement] && (
            <p className="text-xs text-ink-500 mt-1">
              {PLACEMENT_HINTS[form.placement]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="banner-title" className={labelClass}>
            Título
          </label>
          <input
            id="banner-title"
            type="text"
            value={form.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Ej: 20% OFF en raciones de 15kg"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="banner-subtitle" className={labelClass}>
            Subtítulo
          </label>
          <input
            id="banner-subtitle"
            type="text"
            value={form.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            placeholder="Ej: Solo por esta semana"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="banner-link" className={labelClass}>
            Link al hacer clic (opcional)
          </label>
          <input
            id="banner-link"
            type="text"
            value={form.link_url}
            onChange={(e) => onChange({ link_url: e.target.value })}
            placeholder="/catalog"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="banner-order" className={labelClass}>
            Orden
          </label>
          <input
            id="banner-order"
            type="number"
            value={form.sort_order}
            onChange={(e) => onChange({ sort_order: Number(e.target.value) })}
            className={inputClass}
          />
          <p className="text-xs text-ink-500 mt-1">
            Si hay varias promociones en el mismo lugar, se van turnando en
            este orden.
          </p>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            checked={form.is_active}
            onChange={(e) => onChange({ is_active: e.target.checked })}
            className="h-4 w-4 accent-forest-900 border-ink-200 rounded"
          />
          <label
            htmlFor="is_active"
            className="ml-3 text-sm font-medium text-ink-900"
          >
            Mostrar en la web
          </label>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onSubmit}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-forest-900 text-cream-50 font-semibold rounded-md hover:bg-forest-700 transition-colors disabled:opacity-50"
          >
            {isSaving ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
          </button>
          {isEditing && (
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-ink-200 text-ink-900 rounded-md hover:bg-ink-200/70 transition-colors"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

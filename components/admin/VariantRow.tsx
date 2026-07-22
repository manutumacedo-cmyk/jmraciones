/**
 * VariantRow — una ración/variante existente: imagen, nombre, precio, peso,
 * stock (edición inline vía onBlur) y eliminar.
 */

import { useState } from "react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { MarginCalculator } from "@/components/admin/MarginCalculator";

export interface Variant {
  id: number;
  sku: string;
  name: string;
  price: number;
  cost_price?: number | null;
  stock: number | null;
  weight_kg: number | null;
  image_url: string | null;
  media_type: "image" | "video";
}

interface VariantRowProps {
  variant: Variant;
  onUpdate: (patch: Partial<Variant>) => void;
  onDelete: () => void;
}

export function VariantRow({ variant, onUpdate, onDelete }: VariantRowProps) {
  const [price, setPrice] = useState(variant.price);

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-start">
        <div className="md:col-span-1">
          <ImageUploader
            bucket="banners"
            value={variant.image_url}
            mediaType={variant.media_type}
            allowVideo
            aspectRatio={1}
            minWidth={800}
            minHeight={800}
            onUploaded={(url, mediaType) => onUpdate({ image_url: url, media_type: mediaType })}
            label="Imagen o video"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Nombre</label>
          <input
            type="text"
            defaultValue={variant.name}
            onBlur={(e) => onUpdate({ name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Precio de compra</label>
          <input
            type="number"
            defaultValue={variant.cost_price ?? ""}
            onBlur={(e) =>
              onUpdate({ cost_price: e.target.value ? Number(e.target.value) : null })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Precio de venta</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            onBlur={(e) => onUpdate({ price: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Peso (kg)</label>
          <input
            type="number"
            step="0.01"
            defaultValue={variant.weight_kg ?? ""}
            onBlur={(e) =>
              onUpdate({ weight_kg: e.target.value ? Number(e.target.value) : null })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Stock</label>
          <input
            type="number"
            defaultValue={variant.stock ?? 0}
            onBlur={(e) => onUpdate({ stock: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          {(variant.stock ?? 0) === 0 && (
            <span className="text-xs font-bold text-red-700">Sin stock</span>
          )}
        </div>
      </div>

      <div className="mt-3">
        <MarginCalculator
          price={price}
          costPrice={variant.cost_price}
          onApplyPrice={(suggested) => {
            setPrice(suggested);
            onUpdate({ price: suggested });
          }}
        />
      </div>

      <button onClick={onDelete} className="mt-3 text-xs font-semibold text-red-600 hover:underline">
        Eliminar ración
      </button>
    </div>
  );
}

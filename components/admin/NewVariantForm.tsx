/**
 * NewVariantForm — formulario para agregar una ración nueva a un producto.
 */

import { useState } from "react";

const EMPTY_VARIANT = { sku: "", name: "", price: "", stock: "", weight_kg: "" };

interface NewVariantFormProps {
  onSubmit: (variant: {
    sku: string;
    name: string;
    price: number;
    stock: number;
    weight_kg?: number;
  }) => Promise<void>;
}

export function NewVariantForm({ onSubmit }: NewVariantFormProps) {
  const [variant, setVariant] = useState(EMPTY_VARIANT);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    if (!variant.sku || !variant.name || !variant.price) {
      setError("Completá SKU, nombre y precio de la ración");
      return;
    }
    setError(null);
    await onSubmit({
      sku: variant.sku,
      name: variant.name,
      price: Number(variant.price),
      stock: variant.stock ? Number(variant.stock) : 0,
      weight_kg: variant.weight_kg ? Number(variant.weight_kg) : undefined,
    });
    setVariant(EMPTY_VARIANT);
  }

  return (
    <div className="border-t border-gray-200 pt-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Agregar Ración</h3>
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <input
          type="text"
          placeholder="SKU"
          value={variant.sku}
          onChange={(e) => setVariant((v) => ({ ...v, sku: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Nombre (ej: Bolsa 15kg)"
          value={variant.name}
          onChange={(e) => setVariant((v) => ({ ...v, name: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          placeholder="Precio"
          value={variant.price}
          onChange={(e) => setVariant((v) => ({ ...v, price: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          placeholder="Peso (kg)"
          value={variant.weight_kg}
          onChange={(e) => setVariant((v) => ({ ...v, weight_kg: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          placeholder="Stock"
          value={variant.stock}
          onChange={(e) => setVariant((v) => ({ ...v, stock: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
      </div>
      <button
        onClick={handleAdd}
        className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors text-sm font-semibold"
      >
        + Agregar Ración
      </button>
    </div>
  );
}

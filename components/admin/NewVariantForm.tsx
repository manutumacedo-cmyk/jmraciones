/**
 * NewVariantForm — formulario para agregar una ración nueva a un producto.
 *
 * El SKU se deriva del producto y del nombre de la presentación; el campo
 * queda disponible por si hay que usar el código del proveedor, pero no hace
 * falta completarlo.
 */

import { useState } from "react";
import { MarginCalculator } from "@/components/admin/MarginCalculator";
import { buildSku } from "@/lib/product-form";

const EMPTY_VARIANT = { sku: "", name: "", price: "", cost_price: "", stock: "", weight_kg: "" };

interface NewVariantFormProps {
  /** Slug del producto: base del SKU automático. */
  productSlug: string;
  onSubmit: (variant: {
    sku: string;
    name: string;
    price: number;
    cost_price?: number;
    stock: number;
    weight_kg?: number;
  }) => Promise<void>;
}

export function NewVariantForm({ productSlug, onSubmit }: NewVariantFormProps) {
  const [variant, setVariant] = useState(EMPTY_VARIANT);
  const [showSku, setShowSku] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const autoSku = variant.name ? buildSku(productSlug, variant.name) : "";

  async function handleAdd() {
    if (!variant.name || !variant.price) {
      setError("Completá el nombre de la presentación y su precio de venta");
      return;
    }
    setError(null);
    await onSubmit({
      sku: variant.sku.trim() || autoSku,
      name: variant.name,
      price: Number(variant.price),
      cost_price: variant.cost_price ? Number(variant.cost_price) : undefined,
      stock: variant.stock ? Number(variant.stock) : 0,
      weight_kg: variant.weight_kg ? Number(variant.weight_kg) : undefined,
    });
    setVariant(EMPTY_VARIANT);
    setShowSku(false);
  }

  return (
    <div className="border-t border-gray-200 pt-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Agregar Ración</h3>
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <input
          type="text"
          placeholder="Nombre (ej: Bolsa 15kg)"
          value={variant.name}
          onChange={(e) => setVariant((v) => ({ ...v, name: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          placeholder="Precio de compra"
          value={variant.cost_price}
          onChange={(e) => setVariant((v) => ({ ...v, cost_price: e.target.value }))}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          placeholder="Precio de venta"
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

      <div className="mt-2">
        {showSku ? (
          <div>
            <input
              type="text"
              placeholder={autoSku || "SKU"}
              value={variant.sku}
              onChange={(e) => setVariant((v) => ({ ...v, sku: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-full md:w-1/2"
            />
            <p className="text-xs text-gray-500 mt-1">
              Si lo dejás vacío se usa <span className="tabular-nums">{autoSku || "el generado del nombre"}</span>.
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowSku(true)}
            className="text-xs text-gray-600 hover:underline"
          >
            Usar un código (SKU) propio en vez del automático
          </button>
        )}
      </div>

      <div className="mt-3">
        <MarginCalculator
          price={Number(variant.price) || 0}
          costPrice={variant.cost_price ? Number(variant.cost_price) : null}
          onApplyPrice={(suggested) => setVariant((v) => ({ ...v, price: String(suggested) }))}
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

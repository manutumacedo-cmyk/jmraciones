/**
 * AdvancedProductFields — bloque plegable con todo lo que NO hace falta para
 * publicar: descripción, descuento, tags y costo/peso de la ración.
 *
 * Se muestra cerrado por defecto para que el alta se vea corta.
 */

"use client";

import { useState } from "react";
import { MarginCalculator } from "@/components/admin/MarginCalculator";

interface AdvancedValues {
  description: string;
  discount_percent: string;
  tags: string;
  variantCostPrice: string;
  variantWeightKg: string;
  variantPrice: string;
}

interface AdvancedProductFieldsProps {
  values: AdvancedValues;
  onChange: (patch: Partial<AdvancedValues>) => void;
}

const INPUT_CLASS =
  "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

export function AdvancedProductFields({
  values,
  onChange,
}: AdvancedProductFieldsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-semibold text-gray-900">
          Opciones avanzadas{" "}
          <span className="font-normal text-gray-500">
            — descripción, descuento, costo. Podés dejarlo para después.
          </span>
        </span>
        <span className="text-gray-500 text-sm">{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="border-t border-gray-200 p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <textarea
              value={values.description}
              onChange={(e) => onChange({ description: e.target.value })}
              rows={3}
              placeholder="Para qué sirve, para qué animal, qué lo diferencia."
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descuento de venta (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={values.discount_percent}
                onChange={(e) => onChange({ discount_percent: e.target.value })}
                placeholder="Sin descuento"
                className={INPUT_CLASS}
              />
              <p className="text-xs text-gray-500 mt-1">
                Se aplica a todas las presentaciones del producto.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (separados por coma)
              </label>
              <input
                type="text"
                value={values.tags}
                onChange={(e) => onChange({ tags: e.target.value })}
                placeholder="perro, adulto, premium"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio de compra (tu costo)
              </label>
              <input
                type="number"
                min={0}
                value={values.variantCostPrice}
                onChange={(e) => onChange({ variantCostPrice: e.target.value })}
                placeholder="Opcional"
                className={INPUT_CLASS}
              />
              <p className="text-xs text-gray-500 mt-1">
                No se muestra al cliente. Sirve para calcular tu margen.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Peso de la presentación (kg)
              </label>
              <input
                type="number"
                min={0}
                value={values.variantWeightKg}
                onChange={(e) => onChange({ variantWeightKg: e.target.value })}
                placeholder="Opcional"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <MarginCalculator
            price={Number(values.variantPrice) || 0}
            costPrice={values.variantCostPrice ? Number(values.variantCostPrice) : null}
            onApplyPrice={(suggested) => onChange({ variantPrice: String(suggested) })}
          />
        </div>
      )}
    </div>
  );
}

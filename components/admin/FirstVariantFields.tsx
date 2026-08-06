/**
 * FirstVariantFields — primera presentación ("ración") del producto.
 *
 * Se pide en el alta porque un producto sin ninguna ración no se muestra en
 * el catálogo: si no se cargara acá, el producto nacería invisible.
 */

interface FirstVariantValues {
  variantName: string;
  variantPrice: string;
  variantStock: string;
}

interface FirstVariantFieldsProps {
  values: FirstVariantValues;
  onChange: (patch: Partial<FirstVariantValues>) => void;
}

const INPUT_CLASS =
  "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

export function FirstVariantFields({ values, onChange }: FirstVariantFieldsProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-bold text-gray-900">Primera presentación</h3>
      <p className="text-xs text-gray-600 mt-1 mb-4">
        Es lo que el cliente elige y agrega al carrito (una bolsa, un tamaño, un
        formato). Después podés agregar todas las que quieras.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Presentación
          </label>
          <input
            type="text"
            value={values.variantName}
            onChange={(e) => onChange({ variantName: e.target.value })}
            placeholder="Bolsa 15 kg"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Precio de venta
          </label>
          <input
            type="number"
            min={0}
            value={values.variantPrice}
            onChange={(e) => onChange({ variantPrice: e.target.value })}
            placeholder="0"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Stock
          </label>
          <input
            type="number"
            min={0}
            value={values.variantStock}
            onChange={(e) => onChange({ variantStock: e.target.value })}
            placeholder="0"
            className={INPUT_CLASS}
          />
          <p className="text-xs text-gray-500 mt-1">
            Si lo dejás vacío queda en 0.
          </p>
        </div>
      </div>
    </div>
  );
}

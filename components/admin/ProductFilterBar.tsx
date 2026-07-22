/**
 * ProductFilterBar — búsqueda por nombre + filtro por marca y rango de
 * precio para el listado de productos del admin.
 */

"use client";

interface Brand {
  id: number;
  name: string;
}

interface ProductFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  brandId: number | "";
  onBrandIdChange: (value: number | "") => void;
  brands: Brand[];
  minPrice: string;
  onMinPriceChange: (value: string) => void;
  maxPrice: string;
  onMaxPriceChange: (value: string) => void;
  onReset: () => void;
  resultCount: number;
}

export function ProductFilterBar({
  search,
  onSearchChange,
  brandId,
  onBrandIdChange,
  brands,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  onReset,
  resultCount,
}: ProductFilterBarProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200 mb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="lg:col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={brandId}
          onChange={(e) => onBrandIdChange(e.target.value ? Number(e.target.value) : "")}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todas las marcas</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Precio mín."
          value={minPrice}
          onChange={(e) => onMinPriceChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          placeholder="Precio máx."
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-gray-500">{resultCount} producto(s)</p>
        <button
          onClick={onReset}
          className="text-xs font-semibold text-gray-600 hover:underline"
        >
          Limpiar filtros
        </button>
      </div>
    </div>
  );
}

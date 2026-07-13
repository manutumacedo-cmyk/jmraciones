/**
 * FilterBar — Filtros con pills interactivos
 * Maneja: categorías, marcas, ordenamiento
 */

"use client";

import { useEffect, useState } from "react";
import type { Category, Brand } from "@/lib/types";

interface FilterBarProps {
  selectedCategory?: number;
  selectedBrand?: number;
  sortBy?: string;
  onCategoryChange?: (categoryId?: number) => void;
  onBrandChange?: (brandId?: number) => void;
  onSortChange?: (sort: string) => void;
}

export function FilterBar({
  selectedCategory,
  selectedBrand,
  sortBy = "newest",
  onCategoryChange,
  onBrandChange,
  onSortChange,
}: FilterBarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  useEffect(() => {
    fetch("/api/catalog-filters")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.data.categories);
          setBrands(data.data.brands);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="bg-white border-b border-ink-200 py-4 sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4">
        <div className="space-y-4">
          {/* Categorías */}
          <div>
            <p className="text-sm font-semibold text-ink-900 mb-2">Especie</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onCategoryChange?.()}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                  !selectedCategory
                    ? "bg-lime-500 text-forest-900"
                    : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                }`}
              >
                Todos
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange?.(category.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                    selectedCategory === category.id
                      ? "bg-lime-500 text-forest-900"
                      : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                  }`}
                >
                  {category.image_url} {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Marcas */}
          <div>
            <p className="text-sm font-semibold text-ink-900 mb-2">Marca</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onBrandChange?.()}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                  !selectedBrand
                    ? "bg-lime-500 text-forest-900"
                    : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                }`}
              >
                Todas
              </button>
              {brands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => onBrandChange?.(brand.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                    selectedBrand === brand.id
                      ? "bg-lime-500 text-forest-900"
                      : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                  }`}
                >
                  {brand.logo_url} {brand.name}
                </button>
              ))}
            </div>
          </div>

          {/* Ordenamiento */}
          <div>
            <p className="text-sm font-semibold text-ink-900 mb-2">Ordenar por</p>
            <select
              value={sortBy}
              onChange={(e) => onSortChange?.(e.target.value)}
              className="input-base max-w-xs"
            >
              <option value="newest">Más nuevos</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
              <option value="name">Nombre (A-Z)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * FilterBar — Filtros con pills interactivos (categorías, marcas, tags,
 * ordenamiento). Admin: alta, edición y borrado inline de especies y
 * marcas vía EditableFilterGroup + useCatalogFilterAdmin.
 */

"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCatalogFilterAdmin } from "@/hooks/useCatalogFilterAdmin";
import { EditableFilterGroup } from "./EditableFilterGroup";

interface FilterBarProps {
  selectedCategory?: number;
  selectedBrand?: number;
  selectedTag?: string;
  sortBy?: string;
  onCategoryChange?: (categoryId?: number) => void;
  onBrandChange?: (brandId?: number) => void;
  onTagChange?: (tag?: string) => void;
  onSortChange?: (sort: string) => void;
}

export function FilterBar({
  selectedCategory,
  selectedBrand,
  selectedTag,
  sortBy = "newest",
  onCategoryChange,
  onBrandChange,
  onTagChange,
  onSortChange,
}: FilterBarProps) {
  const { isAdmin } = useAuth();
  const {
    categories,
    brands,
    tags,
    loadFilters,
    createCategory,
    updateCategoryName,
    deleteCategoryById,
    createBrand,
    updateBrandName,
    deleteBrandById,
  } = useCatalogFilterAdmin({
    selectedCategory,
    selectedBrand,
    onCategoryChange,
    onBrandChange,
  });

  useEffect(() => {
    loadFilters().catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-white border-b border-ink-200 py-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="space-y-4">
          <EditableFilterGroup
            label="Especie"
            allLabel="Todos"
            items={categories}
            selectedId={selectedCategory}
            onSelect={onCategoryChange || (() => {})}
            isAdmin={isAdmin}
            addPlaceholder="Nombre de la especie"
            onCreate={createCategory}
            onUpdate={updateCategoryName}
            onDelete={deleteCategoryById}
          />

          <EditableFilterGroup
            label="Marca"
            allLabel="Todas"
            items={brands}
            selectedId={selectedBrand}
            onSelect={onBrandChange || (() => {})}
            isAdmin={isAdmin}
            addPlaceholder="Nombre de la marca"
            onCreate={createBrand}
            onUpdate={updateBrandName}
            onDelete={deleteBrandById}
          />

          {/* Tags */}
          {tags.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-ink-900 mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onTagChange?.()}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                    !selectedTag
                      ? "bg-lime-500 text-forest-900"
                      : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                  }`}
                >
                  Todos
                </button>
                {tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => onTagChange?.(tag)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                      selectedTag === tag
                        ? "bg-lime-500 text-forest-900"
                        : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {isAdmin && (
                <p className="text-xs text-ink-500 mt-2">
                  Los tags se editan desde cada producto (Admin → Productos), no
                  existen como lista independiente.
                </p>
              )}
            </div>
          )}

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

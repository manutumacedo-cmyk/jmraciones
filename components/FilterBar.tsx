/**
 * FilterBar — Filtros con pills interactivos (categorías, marcas, tags,
 * ordenamiento). Pensado con intención de marketing, no como un dump de
 * opciones: arriba de todo un toggle de Ofertas (si hay), después las
 * marcas más relevantes (por cantidad de productos) con las que tienen
 * descuento marcadas, y el resto de filtros (tags) colapsado detrás de
 * "Más filtros" para no abrumar. Admin: alta, edición y borrado inline de
 * especies y marcas vía EditableFilterGroup + useCatalogFilterAdmin.
 */

"use client";

import { useEffect, useState } from "react";
import { Flame, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCatalogFilterAdmin } from "@/hooks/useCatalogFilterAdmin";
import { EditableFilterGroup } from "./EditableFilterGroup";

const VISIBLE_BRANDS_COLLAPSED = 6;

interface FilterBarProps {
  selectedCategory?: number;
  selectedBrand?: number;
  selectedTag?: string;
  discountOnly?: boolean;
  sortBy?: string;
  onCategoryChange?: (categoryId?: number) => void;
  onBrandChange?: (brandId?: number) => void;
  onTagChange?: (tag?: string) => void;
  onDiscountOnlyChange?: (value: boolean) => void;
  onSortChange?: (sort: string) => void;
}

export function FilterBar({
  selectedCategory,
  selectedBrand,
  selectedTag,
  discountOnly,
  sortBy = "newest",
  onCategoryChange,
  onBrandChange,
  onTagChange,
  onDiscountOnlyChange,
  onSortChange,
}: FilterBarProps) {
  const { isAdmin } = useAuth();
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const {
    categories,
    brands,
    tags,
    hasAnyDiscount,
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

  // Una marca o especie sin productos visibles solo lleva a un catálogo
  // vacío, así que no se le ofrece al cliente. El admin sí las ve, porque
  // desde acá mismo las crea, renombra y borra.
  const withResults = (items: typeof brands, selectedId?: number) =>
    isAdmin
      ? items
      : items.filter((i) => i.productCount > 0 || i.id === selectedId);

  const availableCategories = withResults(categories, selectedCategory);
  const availableBrands = withResults(brands, selectedBrand);

  const visibleBrands =
    showAllBrands || availableBrands.length <= VISIBLE_BRANDS_COLLAPSED
      ? availableBrands
      : availableBrands.slice(0, VISIBLE_BRANDS_COLLAPSED);

  return (
    <div className="bg-white border-b border-ink-200 py-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="space-y-4">
          {/* Ofertas — primero, es lo que más vende */}
          {(hasAnyDiscount || discountOnly) && onDiscountOnlyChange && (
            <button
              onClick={() => onDiscountOnlyChange(!discountOnly)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-fast ${
                discountOnly
                  ? "bg-danger text-white"
                  : "bg-danger/10 text-danger hover:bg-danger/20"
              }`}
            >
              <Flame size={16} /> Solo ofertas
            </button>
          )}

          <EditableFilterGroup
            label="Especie"
            allLabel="Todos"
            items={availableCategories}
            selectedId={selectedCategory}
            onSelect={onCategoryChange || (() => {})}
            isAdmin={isAdmin}
            addPlaceholder="Nombre de la especie"
            onCreate={createCategory}
            onUpdate={updateCategoryName}
            onDelete={deleteCategoryById}
          />

          <div>
            <EditableFilterGroup
              label="Marca"
              allLabel="Todas"
              items={visibleBrands}
              selectedId={selectedBrand}
              onSelect={onBrandChange || (() => {})}
              isAdmin={isAdmin}
              addPlaceholder="Nombre de la marca"
              onCreate={createBrand}
              onUpdate={updateBrandName}
              onDelete={deleteBrandById}
            />
            {availableBrands.length > VISIBLE_BRANDS_COLLAPSED && (
              <button
                onClick={() => setShowAllBrands((v) => !v)}
                className="flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline mt-2"
              >
                {showAllBrands ? (
                  <>
                    Ver menos marcas <ChevronUp size={14} />
                  </>
                ) : (
                  <>
                    Ver todas las marcas ({availableBrands.length}) <ChevronDown size={14} />
                  </>
                )}
              </button>
            )}
          </div>

          {/* Ordenamiento — queda siempre visible, es de uso frecuente */}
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

          {/* Tags — el filtro más "de detalle", colapsado por default */}
          {tags.length > 0 && (
            <div>
              <button
                onClick={() => setShowMoreFilters((v) => !v)}
                className="flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline"
              >
                {showMoreFilters ? "Menos filtros" : "Más filtros"}
                {showMoreFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showMoreFilters && (
                <div className="mt-3">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * CategoryBrandPicker — selects de categoría y marca con alta rápida inline
 * (POST /api/admin/categories y /api/admin/brands) para no salir del editor
 * de producto a crear una categoría o marca nueva.
 */

"use client";

import { useState } from "react";
import { slugify } from "@/lib/utils";

interface Category {
  id: number;
  name: string;
}
interface Brand {
  id: number;
  name: string;
}

interface CategoryBrandPickerProps {
  token: string | null;
  categories: Category[];
  brands: Brand[];
  categoryId: number;
  brandId: number | null;
  onCategoryIdChange: (id: number) => void;
  onBrandIdChange: (id: number | null) => void;
  onCategoryCreated: (category: Category) => void;
  onBrandCreated: (brand: Brand) => void;
}

export function CategoryBrandPicker({
  token,
  categories,
  brands,
  categoryId,
  brandId,
  onCategoryIdChange,
  onBrandIdChange,
  onCategoryCreated,
  onBrandCreated,
}: CategoryBrandPickerProps) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [showNewBrand, setShowNewBrand] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateCategory() {
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCategoryName.trim(), slug: slugify(newCategoryName) }),
      });
      if (!res.ok) throw new Error("Failed to create category");
      const { data } = await res.json();
      onCategoryCreated(data);
      onCategoryIdChange(data.id);
      setNewCategoryName("");
      setShowNewCategory(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando categoría");
    }
  }

  async function handleCreateBrand() {
    if (!newBrandName.trim()) return;
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newBrandName.trim(), slug: slugify(newBrandName) }),
      });
      if (!res.ok) throw new Error("Failed to create brand");
      const { data } = await res.json();
      onBrandCreated(data);
      onBrandIdChange(data.id);
      setNewBrandName("");
      setShowNewBrand(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando marca");
    }
  }

  return (
    <>
      {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
        <div className="flex gap-2">
          <select
            value={categoryId || ""}
            onChange={(e) => onCategoryIdChange(Number(e.target.value))}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {/* Sin este placeholder el select mostraría la primera categoría
                aunque el formulario todavía no tenga ninguna elegida. */}
            {!categoryId && <option value="">Elegí una categoría</option>}
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewCategory((v) => !v)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            + Nueva
          </button>
        </div>
        {showNewCategory && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Nombre de la categoría"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
            >
              Crear
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Marca</label>
        <div className="flex gap-2">
          <select
            value={brandId || ""}
            onChange={(e) => onBrandIdChange(e.target.value ? Number(e.target.value) : null)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sin marca</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewBrand((v) => !v)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            + Nueva
          </button>
        </div>
        {showNewBrand && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              placeholder="Nombre de la marca"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleCreateBrand}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
            >
              Crear
            </button>
          </div>
        )}
      </div>
    </>
  );
}

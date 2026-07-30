/**
 * /admin/products/new — Crear un producto nuevo
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { CategoryBrandPicker } from "@/components/admin/CategoryBrandPicker";

interface Category {
  id: number;
  name: string;
}
interface Brand {
  id: number;
  name: string;
}

const EMPTY_FORM = {
  slug: "",
  name: "",
  description: "",
  category_id: "",
  brand_id: "",
  base_price: "",
  discount_percent: "",
  image_url: "",
  media_type: "image" as "image" | "video",
  tags: "",
};

export default function NewProductPage() {
  const router = useRouter();
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/catalog-filters")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.data.categories);
          setBrands(data.data.brands);
        }
      });
  }, []);

  async function handleSubmit() {
    const missing = [
      !form.name && "nombre",
      !form.slug && "slug",
      !form.category_id && "categoría",
      !form.base_price && "precio base",
    ].filter(Boolean);

    if (missing.length > 0) {
      setError(`Falta completar: ${missing.join(", ")}`);
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: form.slug,
          name: form.name,
          description: form.description || undefined,
          category_id: Number(form.category_id),
          brand_id: form.brand_id ? Number(form.brand_id) : undefined,
          base_price: Number(form.base_price),
          discount_percent: form.discount_percent ? Number(form.discount_percent) : undefined,
          image_url: form.image_url || undefined,
          media_type: form.media_type,
          tags: form.tags
            ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create product");
      }

      const data = await res.json();
      router.push(`/admin/products/${data.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando producto");
    } finally {
      setIsSaving(false);
    }
  }

  if (tokenLoading) {
    return <div className="text-center text-gray-600 py-8">Cargando...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Nuevo Producto</h1>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-800">{error}</div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 max-w-2xl space-y-4">
        <ImageUploader
          bucket="banners"
          value={form.image_url}
          mediaType={form.media_type}
          allowVideo
          aspectRatio={1}
          minWidth={800}
          minHeight={800}
          onUploaded={(url, mediaType) => setForm((f) => ({ ...f, image_url: url, media_type: mediaType }))}
          label="Imagen o video del producto"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Slug (URL)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="mi-producto-nuevo"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <CategoryBrandPicker
            token={token}
            categories={categories}
            brands={brands}
            categoryId={form.category_id ? Number(form.category_id) : 0}
            brandId={form.brand_id ? Number(form.brand_id) : null}
            onCategoryIdChange={(categoryId) => setForm((f) => ({ ...f, category_id: String(categoryId) }))}
            onBrandIdChange={(brandId) => setForm((f) => ({ ...f, brand_id: brandId ? String(brandId) : "" }))}
            onCategoryCreated={(category) => setCategories((prev) => [...prev, category])}
            onBrandCreated={(brand) => setBrands((prev) => [...prev, brand])}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Precio Base
            </label>
            <input
              type="number"
              value={form.base_price}
              onChange={(e) => setForm((f) => ({ ...f, base_price: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descuento de venta (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="Sin descuento"
              value={form.discount_percent}
              onChange={(e) => setForm((f) => ({ ...f, discount_percent: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (separados por coma)
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              placeholder="perro, adulto, premium"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {isSaving ? "Creando..." : "Crear Producto"}
        </button>
      </div>
    </div>
  );
}

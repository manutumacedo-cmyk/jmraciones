/**
 * /admin/products/[id] — Editar producto y gestionar sus raciones (variantes)
 */

"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface Category {
  id: number;
  name: string;
}
interface Brand {
  id: number;
  name: string;
}

interface Variant {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number | null;
  weight_kg: number | null;
  image_url: string | null;
  media_type: "image" | "video";
}

interface ProductDetail {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category_id: number;
  brand_id: number | null;
  base_price: number;
  image_url: string | null;
  media_type: "image" | "video";
  is_active: boolean;
  tags: string[];
  variants: Variant[];
}

const EMPTY_VARIANT = { sku: "", name: "", price: "", stock: "", weight_kg: "", image_url: "" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { token, isLoading: tokenLoading } = useAdminAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newVariant, setNewVariant] = useState(EMPTY_VARIANT);

  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load product");
      const data = await res.json();
      setProduct(data.data);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error cargando producto",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    if (tokenLoading || !token) return;
    loadProduct();
    fetch("/api/catalog-filters")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.data.categories);
          setBrands(data.data.brands);
        }
      });
  }, [token, tokenLoading, id, loadProduct]);

  function updateField<K extends keyof ProductDetail>(key: K, value: ProductDetail[K]) {
    setProduct((p) => (p ? { ...p, [key]: value } : p));
  }

  async function handleSaveProduct() {
    if (!product) return;
    setIsSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: product.name,
          description: product.description || undefined,
          category_id: product.category_id,
          brand_id: product.brand_id || undefined,
          base_price: product.base_price,
          image_url: product.image_url || undefined,
          media_type: product.media_type,
          is_active: product.is_active,
          tags: product.tags,
        }),
      });
      if (!res.ok) throw new Error("Failed to save product");
      setMessage({ type: "success", text: "Producto guardado correctamente" });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error guardando producto",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProduct() {
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete product");
      }
      router.push("/admin/products");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error eliminando producto",
      });
    }
  }

  async function handleAddVariant() {
    if (!newVariant.sku || !newVariant.name || !newVariant.price) {
      setMessage({ type: "error", text: "Completá SKU, nombre y precio de la ración" });
      return;
    }

    try {
      const res = await fetch(`/api/admin/products/${id}/variants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sku: newVariant.sku,
          name: newVariant.name,
          price: Number(newVariant.price),
          stock: newVariant.stock ? Number(newVariant.stock) : 0,
          weight_kg: newVariant.weight_kg ? Number(newVariant.weight_kg) : undefined,
          image_url: newVariant.image_url || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to create variant");
      setNewVariant(EMPTY_VARIANT);
      await loadProduct();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error creando ración",
      });
    }
  }

  async function updateVariantField(variantId: number, patch: Partial<Variant>) {
    try {
      const res = await fetch(`/api/admin/products/${id}/variants/${variantId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Failed to update variant");
      await loadProduct();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error actualizando ración",
      });
    }
  }

  async function handleDeleteVariant(variantId: number) {
    try {
      const res = await fetch(`/api/admin/products/${id}/variants/${variantId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete variant");
      }
      await loadProduct();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error eliminando ración",
      });
    }
  }

  if (tokenLoading || isLoading || !product) {
    return <div className="text-center text-gray-600 py-8">Cargando producto...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Editar Producto</h1>
        <button
          onClick={handleDeleteProduct}
          className="text-sm font-semibold text-red-600 hover:underline"
        >
          Eliminar producto
        </button>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Datos del producto */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6 space-y-4">
        <ImageUploader
          bucket="banners"
          value={product.image_url}
          mediaType={product.media_type}
          allowVideo
          onUploaded={(url, mediaType) => {
            updateField("image_url", url);
            updateField("media_type", mediaType);
          }}
          label="Imagen o video del producto"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
            <input
              type="text"
              value={product.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
            <select
              value={product.category_id}
              onChange={(e) => updateField("category_id", Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Marca</label>
            <select
              value={product.brand_id || ""}
              onChange={(e) =>
                updateField("brand_id", e.target.value ? Number(e.target.value) : null)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sin marca</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Precio Base
            </label>
            <input
              type="number"
              value={product.base_price}
              onChange={(e) => updateField("base_price", Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (separados por coma)
            </label>
            <input
              type="text"
              value={product.tags.join(", ")}
              onChange={(e) =>
                updateField(
                  "tags",
                  e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
          <textarea
            value={product.description || ""}
            onChange={(e) => updateField("description", e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            checked={product.is_active}
            onChange={(e) => updateField("is_active", e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="is_active" className="ml-3 text-sm font-medium text-gray-700">
            Publicado (visible en el catálogo)
          </label>
        </div>

        <button
          onClick={handleSaveProduct}
          disabled={isSaving}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {isSaving ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>

      {/* Raciones / variantes */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Raciones</h2>

        <div className="space-y-4 mb-6">
          {product.variants.map((variant) => (
            <div key={variant.id} className="border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                <div className="md:col-span-1">
                  <ImageUploader
                    bucket="banners"
                    value={variant.image_url}
                    mediaType={variant.media_type}
                    allowVideo
                    onUploaded={(url, mediaType) =>
                      updateVariantField(variant.id, { image_url: url, media_type: mediaType })
                    }
                    label="Imagen o video"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Nombre</label>
                  <input
                    type="text"
                    defaultValue={variant.name}
                    onBlur={(e) => updateVariantField(variant.id, { name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Precio</label>
                  <input
                    type="number"
                    defaultValue={variant.price}
                    onBlur={(e) =>
                      updateVariantField(variant.id, { price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={variant.weight_kg ?? ""}
                    onBlur={(e) =>
                      updateVariantField(variant.id, {
                        weight_kg: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Stock</label>
                  <input
                    type="number"
                    defaultValue={variant.stock ?? 0}
                    onBlur={(e) =>
                      updateVariantField(variant.id, { stock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  {(variant.stock ?? 0) === 0 && (
                    <span className="text-xs font-bold text-red-700">Sin stock</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDeleteVariant(variant.id)}
                className="mt-3 text-xs font-semibold text-red-600 hover:underline"
              >
                Eliminar ración
              </button>
            </div>
          ))}
        </div>

        {/* Nueva ración */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Agregar Ración</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="SKU"
              value={newVariant.sku}
              onChange={(e) => setNewVariant((v) => ({ ...v, sku: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Nombre (ej: Bolsa 15kg)"
              value={newVariant.name}
              onChange={(e) => setNewVariant((v) => ({ ...v, name: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="number"
              placeholder="Precio"
              value={newVariant.price}
              onChange={(e) => setNewVariant((v) => ({ ...v, price: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="number"
              placeholder="Peso (kg)"
              value={newVariant.weight_kg}
              onChange={(e) => setNewVariant((v) => ({ ...v, weight_kg: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="number"
              placeholder="Stock"
              value={newVariant.stock}
              onChange={(e) => setNewVariant((v) => ({ ...v, stock: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <button
            onClick={handleAddVariant}
            className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors text-sm font-semibold"
          >
            + Agregar Ración
          </button>
        </div>
      </div>
    </div>
  );
}

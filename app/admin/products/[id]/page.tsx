/**
 * /admin/products/[id] — Editar producto y gestionar sus raciones (variantes)
 */

"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { CategoryBrandPicker } from "@/components/admin/CategoryBrandPicker";
import { VariantRow, type Variant } from "@/components/admin/VariantRow";
import { NewVariantForm } from "@/components/admin/NewVariantForm";
import { MissingVariantsNotice } from "@/components/admin/MissingVariantsNotice";

interface Category {
  id: number;
  name: string;
}
interface Brand {
  id: number;
  name: string;
}

interface ProductDetail {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category_id: number;
  brand_id: number | null;
  base_price: number;
  discount_percent: number | null;
  image_url: string | null;
  media_type: "image" | "video";
  is_active: boolean;
  is_featured: boolean;
  tags: string[];
  variants: Variant[];
}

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
          discount_percent: product.discount_percent ?? null,
          image_url: product.image_url || undefined,
          media_type: product.media_type,
          is_active: product.is_active,
          is_featured: product.is_featured,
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

  async function handleAddVariant(variant: {
    sku: string;
    name: string;
    price: number;
    cost_price?: number;
    stock: number;
    weight_kg?: number;
  }) {
    try {
      const res = await fetch(`/api/admin/products/${id}/variants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(variant),
      });
      if (!res.ok) throw new Error("Failed to create variant");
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

      {product.variants.length === 0 && (
        <div className="mb-6">
          <MissingVariantsNotice href="#raciones" />
        </div>
      )}

      {/* Datos del producto */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6 space-y-4">
        <ImageUploader
          bucket="banners"
          value={product.image_url}
          mediaType={product.media_type}
          allowVideo
          aspectRatio={1}
          minWidth={800}
          minHeight={800}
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

          <CategoryBrandPicker
            token={token}
            categories={categories}
            brands={brands}
            categoryId={product.category_id}
            brandId={product.brand_id}
            onCategoryIdChange={(categoryId) => updateField("category_id", categoryId)}
            onBrandIdChange={(brandId) => updateField("brand_id", brandId)}
            onCategoryCreated={(category) => setCategories((prev) => [...prev, category])}
            onBrandCreated={(brand) => setBrands((prev) => [...prev, brand])}
          />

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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descuento de venta (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="Sin descuento"
              value={product.discount_percent ?? ""}
              onChange={(e) =>
                updateField(
                  "discount_percent",
                  e.target.value ? Number(e.target.value) : null
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Se aplica a todas las raciones del producto. En el catálogo se
              muestra el precio anterior tachado y el badge &quot;-{product.discount_percent || "X"}%&quot; sobre la imagen.
            </p>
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

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_featured"
            checked={product.is_featured}
            onChange={(e) => updateField("is_featured", e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="is_featured" className="ml-3 text-sm font-medium text-gray-700">
            Destacado en home (aparece en la vitrina de la página principal)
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
      <div id="raciones" className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 scroll-mt-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Raciones</h2>
        <p className="text-sm text-gray-600 mb-4">
          Sin al menos una ración el producto no se muestra en el catálogo.
        </p>

        <div className="space-y-4 mb-6">
          {product.variants.map((variant) => (
            <VariantRow
              key={variant.id}
              variant={variant}
              onUpdate={(patch) => updateVariantField(variant.id, patch)}
              onDelete={() => handleDeleteVariant(variant.id)}
            />
          ))}
        </div>

        <NewVariantForm productSlug={product.slug} onSubmit={handleAddVariant} />
      </div>
    </div>
  );
}

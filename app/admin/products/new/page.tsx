/**
 * /admin/products/new — Alta de producto con lo mínimo para publicarlo:
 * foto, nombre, categoría y primera presentación con precio. Todo lo demás
 * vive en "Opciones avanzadas" o en la ficha del producto.
 */

"use client";

import Link from "next/link";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { useNewProduct } from "@/hooks/useNewProduct";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { CategoryBrandPicker } from "@/components/admin/CategoryBrandPicker";
import { NewProductGuide } from "@/components/admin/NewProductGuide";
import { FirstVariantFields } from "@/components/admin/FirstVariantFields";
import { AdvancedProductFields } from "@/components/admin/AdvancedProductFields";

export default function NewProductPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const {
    form,
    updateForm,
    categories,
    brands,
    setCategories,
    setBrands,
    isSaving,
    error,
    createdProductId,
    handleSubmit,
  } = useNewProduct(token);

  if (tokenLoading) {
    return <div className="text-center text-gray-600 py-8">Cargando...</div>;
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Nuevo Producto</h1>
      <p className="text-gray-600 mb-6">
        Con estos datos ya queda publicado en el catálogo.
      </p>

      <NewProductGuide />

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-800">
          {error}
          {createdProductId && (
            <Link
              href={`/admin/products/${createdProductId}`}
              className="ml-2 font-semibold underline"
            >
              Ir a la ficha del producto
            </Link>
          )}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 space-y-6">
        <ImageUploader
          bucket="banners"
          value={form.image_url}
          mediaType={form.media_type}
          allowVideo
          aspectRatio={1}
          minWidth={800}
          minHeight={800}
          onUploaded={(url, mediaType) =>
            updateForm({ image_url: url, media_type: mediaType })
          }
          label="Foto del producto"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre del producto
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateForm({ name: e.target.value })}
              placeholder="Ración para perro adulto"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Es el título que ve el cliente en el catálogo.
            </p>
          </div>

          <CategoryBrandPicker
            token={token}
            categories={categories}
            brands={brands}
            categoryId={form.category_id ? Number(form.category_id) : 0}
            brandId={form.brand_id ? Number(form.brand_id) : null}
            onCategoryIdChange={(categoryId) =>
              updateForm({ category_id: String(categoryId) })
            }
            onBrandIdChange={(brandId) =>
              updateForm({ brand_id: brandId ? String(brandId) : "" })
            }
            onCategoryCreated={(category) => setCategories((prev) => [...prev, category])}
            onBrandCreated={(brand) => setBrands((prev) => [...prev, brand])}
          />
        </div>

        <FirstVariantFields values={form} onChange={updateForm} />

        <AdvancedProductFields values={form} onChange={updateForm} />

        <div className="flex items-center gap-4">
          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-semibold"
          >
            {isSaving ? "Creando..." : "Crear y publicar producto"}
          </button>
          <Link href="/admin/products" className="text-sm text-gray-600 hover:underline">
            Cancelar
          </Link>
        </div>
      </div>
    </div>
  );
}

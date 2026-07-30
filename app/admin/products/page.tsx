/**
 * /admin/products — Listado de productos: activar/desactivar, eliminar, editar
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, Check, X } from "lucide-react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { useAdminProductFilters } from "@/hooks/useAdminProductFilters";
import { ProductFilterBar } from "@/components/admin/ProductFilterBar";
import { formatCurrency } from "@/lib/utils";

interface AdminVariant {
  id: number;
  stock: number | null;
}

interface AdminProduct {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  media_type: "image" | "video";
  base_price: number;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  category?: { name: string } | null;
  brand?: { id: number; name: string } | null;
  variants: AdminVariant[];
}

export default function AdminProductsPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load products");
      const data = await res.json();
      setProducts(data.data || []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error cargando productos",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (tokenLoading || !token) return;
    loadProducts();
  }, [token, tokenLoading, loadProducts]);

  async function toggleActive(product: AdminProduct) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error actualizando producto",
      });
    }
  }

  async function toggleFeatured(product: AdminProduct) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_featured: !product.is_featured }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error actualizando producto",
      });
    }
  }

  async function handleDelete(product: AdminProduct) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete product");
      }
      await loadProducts();
      setConfirmDeleteId(null);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error eliminando producto",
      });
      setConfirmDeleteId(null);
    }
  }

  async function moveProduct(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= products.length) return;

    // Reordena la lista completa y persiste la posición (índice) de cada
    // producto, así queda determinada sin depender de valores previos.
    const reordered = [...products];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    try {
      await Promise.all(
        reordered.map((product, i) =>
          fetch(`/api/admin/products/${product.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ sort_order: i }),
          })
        )
      );
      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error reordenando productos",
      });
    }
  }

  function stockLabel(product: AdminProduct) {
    if (product.variants.length === 0) {
      return <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">Sin raciones</span>;
    }
    const totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    if (totalStock === 0) {
      return <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-100 text-red-800">Sin stock</span>;
    }
    return <span className="text-xs font-bold px-2 py-0.5 rounded bg-green-100 text-green-800">{totalStock} en stock</span>;
  }

  const {
    search,
    setSearch,
    brandId,
    setBrandId,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    brands,
    filtered,
    reset,
  } = useAdminProductFilters(products);

  const hasActiveFilters = Boolean(search || brandId !== "" || minPrice || maxPrice);

  if (tokenLoading || isLoading) {
    return <div className="text-center text-gray-600 py-8">Cargando productos...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Productos</h1>
        <Link
          href="/admin/products/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Nuevo Producto
        </Link>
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

      <ProductFilterBar
        search={search}
        onSearchChange={setSearch}
        brandId={brandId}
        onBrandIdChange={setBrandId}
        brands={brands}
        minPrice={minPrice}
        onMinPriceChange={setMinPrice}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        onReset={reset}
        resultCount={filtered.length}
      />

      {hasActiveFilters && (
        <p className="text-xs text-gray-500 mb-2">
          Con filtros activos no se puede reordenar — limpiá los filtros para usar las flechas de orden.
        </p>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-gray-600">
            {products.length === 0
              ? "No hay productos todavía. Creá el primero."
              : "Ningún producto coincide con los filtros."}
          </div>
        ) : (
          filtered.map((product) => {
            const index = products.findIndex((p) => p.id === product.id);
            return (
            <div key={product.id} className="p-2.5 sm:p-3 space-y-2">
              <div className="flex items-center gap-3 min-w-0">
                {/* Reordenar */}
                <div className="flex flex-col gap-0.5 flex-shrink-0">
                  <button
                    onClick={() => moveProduct(index, -1)}
                    disabled={hasActiveFilters || index === 0}
                    aria-label="Subir posición"
                    className="p-0.5 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => moveProduct(index, 1)}
                    disabled={hasActiveFilters || index === products.length - 1}
                    aria-label="Bajar posición"
                    className="p-0.5 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                {product.image_url ? (
                  product.media_type === "video" ? (
                    <video
                      src={product.image_url}
                      muted
                      className="w-10 h-10 object-cover rounded-md flex-shrink-0"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt=""
                      className="w-10 h-10 object-cover rounded-md flex-shrink-0"
                    />
                  )
                ) : (
                  <div className="w-10 h-10 rounded-md bg-gray-100 flex-shrink-0" />
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-semibold text-sm text-gray-900 truncate">{product.name}</h3>
                    {/* Un producto sin raciones no llega al catálogo aunque
                        esté activo, así que no puede decir "Publicado". */}
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        !product.is_active
                          ? "bg-gray-100 text-gray-600"
                          : product.variants.length === 0
                            ? "bg-amber-100 text-amber-900"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {!product.is_active
                        ? "Despublicado"
                        : product.variants.length === 0
                          ? "Falta ración"
                          : "Publicado"}
                    </span>
                    {product.is_featured && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        ★
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 truncate">
                    {product.category?.name} {product.brand ? `· ${product.brand.name}` : ""} · {formatCurrency(product.base_price)}
                    {" · "}
                    {stockLabel(product)}
                  </p>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex flex-wrap gap-1.5 pl-[52px]">
                <button
                  onClick={() => toggleActive(product)}
                  className="px-2 py-1 text-xs font-semibold text-blue-700 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
                >
                  {product.is_active ? "Despublicar" : "Publicar"}
                </button>
                <button
                  onClick={() => toggleFeatured(product)}
                  className="px-2 py-1 text-xs font-semibold text-amber-700 bg-amber-50 rounded hover:bg-amber-100 transition-colors"
                >
                  {product.is_featured ? "Quitar de home" : "Destacar"}
                </button>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors text-center"
                >
                  Editar
                </Link>
                {confirmDeleteId === product.id ? (
                  <div className="flex items-center gap-1.5 px-1">
                    <span className="text-xs font-semibold text-red-700">¿Eliminar?</span>
                    <button
                      onClick={() => handleDelete(product)}
                      className="p-1 rounded bg-red-600 text-white"
                      aria-label="Confirmar eliminar"
                    >
                      <Check size={12} />
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="p-1 rounded bg-gray-200 text-gray-700"
                      aria-label="Cancelar"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(product.id)}
                    className="px-2 py-1 text-xs font-semibold text-red-700 bg-red-50 rounded hover:bg-red-100 transition-colors"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
}

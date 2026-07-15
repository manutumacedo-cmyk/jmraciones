/**
 * /admin/products — Listado de productos: activar/desactivar, eliminar, editar
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown } from "lucide-react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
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
  brand?: { name: string } | null;
  variants: AdminVariant[];
}

export default function AdminProductsPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error eliminando producto",
      });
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
    const totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    if (totalStock === 0) {
      return <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-100 text-red-800">Sin stock</span>;
    }
    return <span className="text-xs font-bold px-2 py-0.5 rounded bg-green-100 text-green-800">{totalStock} en stock</span>;
  }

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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
        {products.length === 0 ? (
          <div className="p-6 text-center text-gray-600">
            No hay productos todavía. Creá el primero.
          </div>
        ) : (
          products.map((product, index) => (
            <div key={product.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {/* Reordenar */}
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <button
                    onClick={() => moveProduct(index, -1)}
                    disabled={index === 0}
                    aria-label="Subir posición"
                    className="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    onClick={() => moveProduct(index, 1)}
                    disabled={index === products.length - 1}
                    aria-label="Bajar posición"
                    className="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>

                {product.image_url ? (
                  product.media_type === "video" ? (
                    <video
                      src={product.image_url}
                      muted
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt=""
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  )
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0" />
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        product.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {product.is_active ? "Publicado" : "Despublicado"}
                    </span>
                    {product.is_featured && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        ★ Destacado
                      </span>
                    )}
                    {stockLabel(product)}
                  </div>
                  <p className="text-sm text-gray-600">
                    {product.category?.name} {product.brand ? `· ${product.brand.name}` : ""} · {formatCurrency(product.base_price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap sm:ml-auto sm:flex-shrink-0">
                <button
                  onClick={() => toggleActive(product)}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  {product.is_active ? "Despublicar" : "Publicar"}
                </button>
                <button
                  onClick={() => toggleFeatured(product)}
                  className="text-sm font-semibold text-amber-700 hover:underline"
                >
                  {product.is_featured ? "Quitar de home" : "Destacar en home"}
                </button>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="text-sm font-semibold text-gray-700 hover:underline"
                >
                  Editar
                </Link>
                <button
                  onClick={() => handleDelete(product)}
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

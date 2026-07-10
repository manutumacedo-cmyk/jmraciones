/**
 * ProductCard — Tarjeta de producto individual
 * Mostra imagen, marca, nombre, stock, precio y botón agregar
 */

"use client";

import Link from "next/link";
import { PriceStamp } from "./PriceStamp";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductCardProps {
  product: Product & { variants: ProductVariant[] };
  discountPercent?: number;
}

export function ProductCard({
  product,
  discountPercent,
}: ProductCardProps) {
  const minPrice = Math.min(...product.variants.map((v) => v.price));
  const maxPrice = Math.max(...product.variants.map((v) => v.price));
  const hasVariations = product.variants.length > 1;
  const minStockVariant = product.variants.reduce((prev, current) =>
    prev.stock < current.stock ? prev : current
  );

  const isLowStock = minStockVariant.stock < 5;
  const outOfStock = minStockVariant.stock === 0;

  return (
    <Link href={`/catalog/${product.slug}`}>
      <div className="card bg-white rounded-lg shadow-card hover:shadow-card-hover transition-all duration-base hover:-translate-y-1 cursor-pointer h-full flex flex-col overflow-hidden">
        {/* Imagen */}
        <div className="aspect-square bg-lime-100 flex items-center justify-center text-6xl relative overflow-hidden">
          {product.image_url}

          {/* Badge de descuento */}
          {discountPercent && (
            <div className="absolute top-3 right-3 bg-marigold-500 text-forest-900 text-xs font-black px-3 py-1 rounded-full">
              -{discountPercent}%
            </div>
          )}

          {/* Badge de stock bajo */}
          {isLowStock && !outOfStock && (
            <div className="absolute top-3 left-3 bg-danger text-white text-xs font-bold px-2 py-1 rounded-full">
              Últimas {minStockVariant.stock}
            </div>
          )}

          {/* Badge agotado */}
          {outOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="bg-danger text-white font-bold px-4 py-2 rounded">
                Agotado
              </div>
            </div>
          )}
        </div>

        {/* Contenido */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Marca */}
          {product.brand && (
            <div className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">
              {product.brand.name}
            </div>
          )}

          {/* Nombre */}
          <h3 className="font-display text-base font-semibold text-ink-900 mb-2 line-clamp-2 flex-1">
            {product.name}
          </h3>

          {/* Variantes */}
          {hasVariations && (
            <div className="text-xs text-ink-500 mb-2">
              {product.variants.length} opciones de peso
            </div>
          )}

          {/* Precio */}
          <div className="mb-4">
            <PriceStamp
              price={minPrice}
              discountPercent={discountPercent}
              originalPrice={discountPercent ? Math.ceil(minPrice / (1 - discountPercent / 100)) : undefined}
            />
            {hasVariations && maxPrice !== minPrice && (
              <div className="text-xs text-ink-500 mt-1">
                a ${maxPrice.toLocaleString()}
              </div>
            )}
          </div>

          {/* Botón agregar */}
          <button
            disabled={outOfStock}
            className={`w-full py-2 px-3 rounded-md font-semibold text-sm transition-all duration-base ${
              outOfStock
                ? "bg-ink-200 text-ink-500 cursor-not-allowed"
                : "bg-lime-500 text-forest-900 hover:bg-lime-600 active:scale-95"
            }`}
          >
            {outOfStock ? "No disponible" : "Ver detalles"}
          </button>
        </div>
      </div>
    </Link>
  );
}

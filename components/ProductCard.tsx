/**
 * ProductCard — Tarjeta de producto individual
 * Mostra imagen, marca, nombre, stock, precio y botón agregar
 */

"use client";

import Link from "next/link";
import { ImageOff } from "lucide-react";
import { PriceStamp } from "./PriceStamp";
import { AdminEditLink } from "./AdminEditLink";
import { formatCurrency } from "@/lib/utils";
import { getDiscountedPrice } from "@/lib/pricing";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductCardProps {
  product: Product & { variants: ProductVariant[] };
}

export function ProductCard({ product }: ProductCardProps) {
  if (product.variants.length === 0) return null;

  const minPrice = Math.min(...product.variants.map((v) => v.price));
  const maxPrice = Math.max(...product.variants.map((v) => v.price));
  const hasVariations = product.variants.length > 1;
  const minStockVariant = product.variants.reduce((prev, current) =>
    prev.stock < current.stock ? prev : current
  );

  const discountPercent = product.discount_percent || undefined;
  const discountedMinPrice = getDiscountedPrice(minPrice, discountPercent);

  const isLowStock = minStockVariant.stock < 5;
  const outOfStock = minStockVariant.stock === 0;
  const href = `/catalog/${product.slug}`;

  return (
    <div className="card bg-white rounded-lg shadow-card hover:shadow-card-hover transition-all duration-base hover:-translate-y-1 h-full flex flex-col overflow-hidden">
      {/* Imagen — el link de edición admin es hermano, no anidado, para evitar <a> dentro de <a> */}
      <div className="aspect-square bg-lime-100 relative overflow-hidden">
        <Link
          href={href}
          aria-label={`Ver detalles de ${product.name}`}
          className="flex items-center justify-center w-full h-full"
        >
          {product.image_url ? (
            product.media_type === "video" ? (
              <video
                src={product.image_url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <ImageOff size={40} className="text-lime-400" />
          )}
        </Link>

        <AdminEditLink
          href={`/admin/products/${product.id}`}
          className="absolute bottom-2 right-2 z-10"
        />

        {/* Badge de descuento — arriba a la izquierda, como en las góndolas */}
        {discountPercent && (
          <div className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 bg-danger text-white text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-3 sm:py-1 rounded-full pointer-events-none">
            -{discountPercent}%
          </div>
        )}

        {/* Badge de stock bajo */}
        {isLowStock && !outOfStock && (
          <div className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 bg-forest-900 text-white text-[10px] sm:text-xs font-bold px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full pointer-events-none">
            Últimas {minStockVariant.stock}
          </div>
        )}

        {/* Badge agotado */}
        {outOfStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
            <div className="bg-danger text-white font-bold text-xs sm:text-base px-2 py-1 sm:px-4 sm:py-2 rounded">
              Agotado
            </div>
          </div>
        )}
      </div>

      {/* Contenido */}
      <Link href={href} className="p-2 sm:p-4 flex-1 flex flex-col">
        {/* Marca */}
        {product.brand && (
          <div className="text-[10px] sm:text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">
            {product.brand.name}
          </div>
        )}

        {/* Nombre */}
        <h3 className="font-display text-sm sm:text-base font-semibold text-ink-900 mb-1 sm:mb-2 line-clamp-2 flex-1">
          {product.name}
        </h3>

        {/* Variantes */}
        {hasVariations && (
          <div className="text-[10px] sm:text-xs text-ink-500 mb-1 sm:mb-2">
            {product.variants.length} opciones de peso
          </div>
        )}

        {/* Precio */}
        <div className="mb-2 sm:mb-4">
          <PriceStamp
            price={discountedMinPrice}
            discountPercent={discountPercent}
            originalPrice={discountPercent ? minPrice : undefined}
          />
          {hasVariations && maxPrice !== minPrice && (
            <div className="text-[10px] sm:text-xs text-ink-500 mt-1">
              a {formatCurrency(getDiscountedPrice(maxPrice, discountPercent))}
            </div>
          )}
        </div>

        {/* Botón agregar */}
        <button
          disabled={outOfStock}
          className={`w-full py-1.5 sm:py-2 px-2 sm:px-3 rounded-md font-semibold text-xs sm:text-sm transition-all duration-base ${
            outOfStock
              ? "bg-ink-200 text-ink-500 cursor-not-allowed"
              : "bg-lime-500 text-forest-900 hover:bg-lime-600 active:scale-95"
          }`}
        >
          {outOfStock ? "No disponible" : "Ver detalles"}
        </button>
      </Link>
    </div>
  );
}

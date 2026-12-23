/**
 * ProductCard — Tarjeta de producto individual
 * Muestra foto, marca, nombre, stock y precio
 */

"use client";

import Link from "next/link";
import { ImageOff } from "lucide-react";
import { PriceStamp } from "./PriceStamp";
import { AdminEditLink } from "./AdminEditLink";
import { getDiscountedPrice, visiblePrices } from "@/lib/pricing";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductCardProps {
  product: Product & { variants: ProductVariant[] };
}

export function ProductCard({ product }: ProductCardProps) {
  if (product.variants.length === 0) return null;

  const prices = visiblePrices(product.variants);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasVariations = product.variants.length > 1;
  // Con varias presentaciones, está agotado solo si no queda ninguna.
  const maxStock = Math.max(...product.variants.map((v) => v.stock));

  const discountPercent = product.discount_percent || undefined;
  const discountedMinPrice = getDiscountedPrice(minPrice, discountPercent);

  const isLowStock = maxStock < 5;
  const outOfStock = maxStock === 0;
  const href = `/catalog/${product.slug}`;

  return (
    <div className="group bg-white rounded-lg border border-ink-200 hover:border-forest-900 transition-colors duration-base h-full flex flex-col overflow-hidden">
      {/* Imagen — el link de edición admin es hermano, no anidado, para evitar <a> dentro de <a> */}
      <div className="aspect-square bg-white relative overflow-hidden">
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
                loading="lazy"
                className="w-full h-full object-contain p-3"
              />
            )
          ) : (
            <ImageOff size={40} className="text-forest-900" />
          )}
        </Link>

        <AdminEditLink
          href={`/admin/products/${product.id}`}
          className="absolute bottom-2 right-2 z-10"
        />

        {/* Badge de descuento — arriba a la izquierda, como en las góndolas */}
        {discountPercent && prices.length > 0 && (
          <div className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 bg-danger text-white text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-3 sm:py-1 rounded-full pointer-events-none">
            -{discountPercent}%
          </div>
        )}

        {/* Badge de stock bajo */}
        {isLowStock && !outOfStock && (
          <div className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 bg-forest-900 text-white text-[10px] sm:text-xs font-bold px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full pointer-events-none">
            Últimas {maxStock}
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

      {/* Contenido: nombre, línea y precio, como el pie de las publicaciones */}
      <Link href={href} className="p-3 sm:p-4 flex-1 flex flex-col text-forest-900">
        {product.brand && (
          <p className="text-xs sm:text-sm text-ink-500 mb-0.5">{product.brand.name}</p>
        )}
        <div className="flex-1 mb-3">
          <h3 className="text-sm sm:text-base leading-snug line-clamp-3">{product.name}</h3>
        </div>

        <div className="border-t-2 border-forest-900 pt-3">
          {prices.length === 0 ? (
            <p className="font-extrabold text-base sm:text-lg">Consultar precio</p>
          ) : (
            <>
              {hasVariations && minPrice !== maxPrice && (
                <p className="text-xs text-ink-500 leading-none mb-1">Desde</p>
              )}
              <PriceStamp
                price={discountedMinPrice}
                discountPercent={discountPercent}
                originalPrice={discountPercent ? minPrice : undefined}
              />
            </>
          )}
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            {hasVariations
              ? `${product.variants.length} presentaciones`
              : product.variants[0].name}
          </p>
        </div>
      </Link>
    </div>
  );
}

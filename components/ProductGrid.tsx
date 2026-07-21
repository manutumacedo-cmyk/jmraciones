/**
 * ProductGrid — Grid responsive de ProductCards
 * 2 cols en mobile, 3 en tablet, 4 en desktop
 */

import { ProductCard } from "./ProductCard";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductGridProps {
  products: (Product & { variants: ProductVariant[] })[];
  isLoading?: boolean;
}

export function ProductGrid({ products, isLoading }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="card bg-white rounded-lg shadow-card animate-pulse h-56 sm:h-80"
          >
            <div className="aspect-square bg-ink-200 rounded-t-lg" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-ink-200 rounded w-3/4" />
              <div className="h-3 bg-ink-200 rounded w-1/2" />
              <div className="h-6 bg-ink-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-ink-500 text-lg">No hay productos disponibles</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

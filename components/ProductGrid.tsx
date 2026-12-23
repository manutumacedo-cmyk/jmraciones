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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg bg-cream-100 animate-pulse aspect-[3/5]"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-ink-500 text-lg">No encontramos productos con esa búsqueda. Probá con otra marca o sacá los filtros.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

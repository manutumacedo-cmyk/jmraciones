/**
 * useProductLookup — Trae el catálogo completo una vez y permite buscar
 * producto/variante por variant_id. Reemplaza los lookups que antes se
 * hacían contra los arrays estáticos de lib/seed-products.ts.
 */

"use client";

import { useEffect, useState } from "react";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export function useProductLookup() {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProducts(data.data);
      })
      .finally(() => setIsLoading(false));
  }, []);

  function getVariant(variantId: number) {
    for (const product of products) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (variant) return { variant, product };
    }
    return null;
  }

  return { products, isLoading, getVariant };
}

/**
 * useProductLookup — Trae el catálogo completo una vez y permite buscar
 * producto/variante por variant_id. Reemplaza los lookups que antes se
 * hacían contra los arrays estáticos de lib/seed-products.ts.
 */

"use client";

import { useEffect, useState } from "react";
import { getDiscountedPrice } from "@/lib/pricing";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export function useProductLookup() {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=500")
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

  /** Precio de hoy; si todavía no cargó el catálogo, el que se guardó al agregar. */
  function getPrice(variantId: number, savedPrice: number) {
    const found = getVariant(variantId);
    return found
      ? getDiscountedPrice(found.variant.price, found.product.discount_percent)
      : savedPrice;
  }

  return { products, isLoading, getVariant, getPrice };
}

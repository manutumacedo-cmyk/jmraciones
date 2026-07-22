/**
 * useAdminProductFilters — filtro client-side del listado de productos del
 * admin: texto libre (nombre), marca y rango de precio.
 */

import { useMemo, useState } from "react";

interface FilterableProduct {
  name: string;
  base_price: number;
  brand?: { id: number; name: string } | null;
}

export function useAdminProductFilters<T extends FilterableProduct>(products: T[]) {
  const [search, setSearch] = useState("");
  const [brandId, setBrandId] = useState<number | "">("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const brands = useMemo(() => {
    const seen = new Map<number, string>();
    for (const p of products) {
      if (p.brand) seen.set(p.brand.id, p.brand.name);
    }
    return Array.from(seen, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [products]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;

    return products.filter((p) => {
      if (query && !p.name.toLowerCase().includes(query)) return false;
      if (brandId !== "" && p.brand?.id !== brandId) return false;
      if (min !== undefined && p.base_price < min) return false;
      if (max !== undefined && p.base_price > max) return false;
      return true;
    });
  }, [products, search, brandId, minPrice, maxPrice]);

  function reset() {
    setSearch("");
    setBrandId("");
    setMinPrice("");
    setMaxPrice("");
  }

  return {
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
  };
}

/**
 * useCatalogFilterAdmin — CRUD de categorías y marcas desde el FilterBar del
 * catálogo (alta rápida + edición/borrado inline para admin). Separa la
 * lógica de fetch del componente de presentación (FilterBar).
 */

import { useState } from "react";
import { supabaseAuth } from "@/lib/auth-client";
import { slugify } from "@/lib/utils";
import type { Category, Brand } from "@/lib/types";

async function getToken() {
  const {
    data: { session },
  } = await supabaseAuth.auth.getSession();
  return session?.access_token || null;
}

async function adminFetch(url: string, options: RequestInit = {}) {
  const token = await getToken();
  return fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
}

interface UseCatalogFilterAdminOptions {
  selectedCategory?: number;
  selectedBrand?: number;
  onCategoryChange?: (categoryId?: number) => void;
  onBrandChange?: (brandId?: number) => void;
}

export function useCatalogFilterAdmin({
  selectedCategory,
  selectedBrand,
  onCategoryChange,
  onBrandChange,
}: UseCatalogFilterAdminOptions) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [tags, setTags] = useState<string[]>([]);

  async function loadFilters() {
    const res = await fetch("/api/catalog-filters");
    const data = await res.json();
    if (data.success) {
      setCategories(data.data.categories);
      setBrands(data.data.brands);
      setTags(data.data.tags || []);
    }
  }

  async function createCategory(name: string) {
    const res = await adminFetch("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name, slug: slugify(name) }),
    });
    if (!res.ok) throw new Error("No se pudo crear la especie/categoría");
    const { data } = await res.json();
    setCategories((prev) => [...prev, data]);
  }

  async function updateCategoryName(id: number, name: string) {
    const res = await adminFetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, slug: slugify(name) }),
    });
    if (!res.ok) throw new Error("No se pudo actualizar la especie/categoría");
    const { data } = await res.json();
    setCategories((prev) => prev.map((c) => (c.id === id ? data : c)));
  }

  async function deleteCategoryById(id: number) {
    const res = await adminFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "No se pudo eliminar la especie/categoría");
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (selectedCategory === id) onCategoryChange?.(undefined);
  }

  async function createBrand(name: string) {
    const res = await adminFetch("/api/admin/brands", {
      method: "POST",
      body: JSON.stringify({ name, slug: slugify(name) }),
    });
    if (!res.ok) throw new Error("No se pudo crear la marca");
    const { data } = await res.json();
    setBrands((prev) => [...prev, data]);
  }

  async function updateBrandName(id: number, name: string) {
    const res = await adminFetch(`/api/admin/brands/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, slug: slugify(name) }),
    });
    if (!res.ok) throw new Error("No se pudo actualizar la marca");
    const { data } = await res.json();
    setBrands((prev) => prev.map((b) => (b.id === id ? data : b)));
  }

  async function deleteBrandById(id: number) {
    const res = await adminFetch(`/api/admin/brands/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "No se pudo eliminar la marca");
    }
    setBrands((prev) => prev.filter((b) => b.id !== id));
    if (selectedBrand === id) onBrandChange?.(undefined);
  }

  return {
    categories,
    brands,
    tags,
    loadFilters,
    createCategory,
    updateCategoryName,
    deleteCategoryById,
    createBrand,
    updateBrandName,
    deleteBrandById,
  };
}

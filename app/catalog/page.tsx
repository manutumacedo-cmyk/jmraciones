"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ProductGrid } from "@/components/ProductGrid";
import { CatalogError } from "@/components/CatalogError";
import { CartDrawer } from "@/components/CartDrawer";
import { SiteFooter } from "@/components/SiteFooter";
import { AdminEditLink } from "@/components/AdminEditLink";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

// useSearchParams necesita un límite de Suspense para poder prerenderizar.
export default function CatalogPage() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}

function Catalog() {
  const router = useRouter();
  const searchTerm = useSearchParams().get("q")?.trim() ?? "";
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number>();
  const [selectedBrand, setSelectedBrand] = useState<number>();
  const [selectedTag, setSelectedTag] = useState<string>();
  const [discountOnly, setDiscountOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  // Cargar productos
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const params = new URLSearchParams();
        if (searchTerm) params.set("search", searchTerm);
        if (selectedCategory) params.set("category_id", String(selectedCategory));
        if (selectedBrand) params.set("brand_id", String(selectedBrand));
        if (selectedTag) params.set("tag", selectedTag);
        if (discountOnly) params.set("discount", "true");
        params.set("sort", sortBy);
        // El catálogo no tiene paginación todavía: sin esto el default de 20
        // recortaría el listado en silencio al superar los 20 productos.
        params.set("limit", "100");

        const response = await fetch(`/api/products?${params}`);
        const result = await response.json();

        if (result.success) {
          setProducts(result.data);
        } else {
          setProducts([]);
          setHasError(true);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory, selectedBrand, selectedTag, discountOnly, sortBy]);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />
      <div className="bg-forest-900 px-4 pt-6 pb-10 sm:pt-10 sm:pb-14">
        <div className="max-w-7xl mx-auto text-cream-50">
          <h1 className="text-4xl sm:text-6xl">
            {searchTerm ? `Resultados para “${searchTerm}”` : "Catálogo"}
          </h1>
          {searchTerm && (
            <button
              onClick={() => router.push("/catalog")}
              className="mt-3 font-semibold underline underline-offset-4"
            >
              Ver todos los productos
            </button>
          )}
        </div>
      </div>
      <FilterBar
        selectedCategory={selectedCategory}
        selectedBrand={selectedBrand}
        selectedTag={selectedTag}
        discountOnly={discountOnly}
        sortBy={sortBy}
        onCategoryChange={setSelectedCategory}
        onBrandChange={setSelectedBrand}
        onTagChange={setSelectedTag}
        onDiscountOnlyChange={setDiscountOnly}
        onSortChange={setSortBy}
      />

      <main className="bg-white min-h-96 py-8 sm:py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
              <p className="font-semibold text-forest-900" aria-live="polite">
                {isLoading
                  ? "Cargando productos…"
                  : hasError
                  ? "No pudimos cargar los productos"
                  : `${products.length} producto${products.length !== 1 ? "s" : ""} disponible${products.length !== 1 ? "s" : ""}`}
              </p>
            <AdminEditLink href="/admin/products/new" label="+ Agregar producto" />
          </div>

          {hasError && !isLoading ? (
            <CatalogError />
          ) : (
            <ProductGrid products={products} isLoading={isLoading} />
          )}
        </div>
      </main>

      <SiteFooter />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

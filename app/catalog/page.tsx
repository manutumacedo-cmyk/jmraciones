"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { PromoStrip } from "@/components/PromoStrip";
import { Hero } from "@/components/Hero";
import { FilterBar } from "@/components/FilterBar";
import { ProductGrid } from "@/components/ProductGrid";
import { CatalogError } from "@/components/CatalogError";
import { CartDrawer } from "@/components/CartDrawer";
import { BrandsBanner } from "@/components/BrandsBanner";
import { AdminEditLink } from "@/components/AdminEditLink";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export default function CatalogPage() {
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
  }, [selectedCategory, selectedBrand, selectedTag, discountOnly, sortBy]);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />
      <PromoStrip />
      <Hero />
      <BrandsBanner placement="brands" title="Nuestras Marcas" />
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

      <main className="bg-cream-50 min-h-screen py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="font-display text-3xl font-bold text-forest-900 mb-2">
                Catálogo
              </h2>
              <p className="text-ink-500">
                {isLoading
                  ? "Cargando productos…"
                  : hasError
                  ? "No pudimos cargar los productos"
                  : `${products.length} producto${products.length !== 1 ? "s" : ""} disponible${products.length !== 1 ? "s" : ""}`}
              </p>
            </div>
            <AdminEditLink href="/admin/products/new" label="+ Agregar producto" />
          </div>

          {hasError && !isLoading ? (
            <CatalogError />
          ) : (
            <ProductGrid products={products} isLoading={isLoading} />
          )}
        </div>
      </main>

      <BrandsBanner placement="promo" title="Ofertas y Promociones" />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

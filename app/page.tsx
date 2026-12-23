"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ProductGrid } from "@/components/ProductGrid";
import { CatalogError } from "@/components/CatalogError";
import { CartDrawer } from "@/components/CartDrawer";
import { SiteFooter } from "@/components/SiteFooter";
import { BannerSlot } from "@/components/BannerSlot";
import { HomeHero } from "@/components/home/HomeHero";
import { HowToBuy } from "@/components/home/HowToBuy";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import type { Product, ProductVariant } from "@/lib/types";

type ProductWithVariants = Product & { variants: ProductVariant[] };

const DEFAULT_HOME_FEATURED_LIMIT = 8;

export default function Home() {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { settings, isLoading: isLoadingSettings } = useSiteSettings();

  useEffect(() => {
    if (isLoadingSettings) return;
    const limit = Number(settings.home_featured_limit) || DEFAULT_HOME_FEATURED_LIMIT;
    const load = (query: string) =>
      fetch(`/api/products?${query}limit=${limit}&sort=newest`).then((res) => res.json());
    // Sin productos marcados como destacados, mostrar los últimos cargados.
    load("featured=true&")
      .then((result) =>
        result.success && result.data.length === 0 ? load("") : result
      )
      .then((result) => {
        if (result.success) setProducts(result.data);
        else setHasError(true);
      })
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false));
  }, [isLoadingSettings, settings.home_featured_limit]);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />
      <main>
        <HomeHero />

        <section className="bg-white px-4 py-14 sm:py-20">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8 sm:mb-12">
              <h2 className="text-forest-900 text-3xl sm:text-5xl">Destacados</h2>
              <Link
                href="/catalog"
                className="text-forest-900 font-bold underline underline-offset-4"
              >
                Ver todo el catálogo
              </Link>
            </div>
            {hasError ? (
              <CatalogError />
            ) : (
              <ProductGrid products={products} isLoading={isLoading} />
            )}

            {/* Banners del admin: solo ocupan lugar si hay algo cargado */}
            <div className="mt-12 empty:hidden">
              <BannerSlot
                placement="home_promo_wide"
                className="w-full aspect-[3/1] object-cover"
                showCaption
              />
            </div>
            <div className="mt-12 empty:hidden">
              <BannerSlot
                placement="home_video"
                className="w-full aspect-video object-cover"
                videoControls
                showCaption
              />
            </div>
          </div>
        </section>

        <HowToBuy />
      </main>
      <SiteFooter />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

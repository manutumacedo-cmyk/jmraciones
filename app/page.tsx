"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Truck,
  ShieldCheck,
  Heart,
  Smartphone,
  CreditCard,
  Clock,
  MapPin,
  Tag,
} from "lucide-react";
import { Header } from "@/components/Header";
import { PromoStrip } from "@/components/PromoStrip";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { BannerSlot } from "@/components/BannerSlot";
import { HomeInfoColumn } from "@/components/HomeInfoColumn";
import { HomeHero } from "@/components/home/HomeHero";
import { PromoSlotRow } from "@/components/home/PromoSlotRow";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { PromoPlaceholder } from "@/components/home/PromoPlaceholder";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { formatWhatsapp } from "@/lib/utils";
import type { Product, ProductVariant } from "@/lib/types";

type ProductWithVariants = Product & { variants: ProductVariant[] };

const DEFAULT_HOME_FEATURED_LIMIT = 8;

export default function Home() {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { settings, isLoading: isLoadingSettings, whatsappNumber } = useSiteSettings();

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
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [isLoadingSettings, settings.home_featured_limit]);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />
      <PromoStrip />

      {/* ============ HERO comercial: copy + media grande ============ */}
      <HomeHero />

      {/* ============ Tres cajas promocionales ============ */}
      <PromoSlotRow />

      {/* ======= PRODUCTOS (centro) flanqueado por columnas 4 y 5 ======= */}
      <section className="bg-cream-50 py-12 sm:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-forest-900 mb-2">
              Novedades
            </h2>
            <p className="text-ink-500 text-lg">
              Lo último que sumamos a nuestro catálogo
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_minmax(0,220px)]">
            {/* Columna 4 (izquierda) */}
            <HomeInfoColumn
              heading="¿Por qué elegirnos?"
              className="lg:order-1"
              items={[
                {
                  icon: ShieldCheck,
                  title: "Calidad garantizada",
                  text: "Trabajamos solo con marcas premium y confiables.",
                },
                {
                  icon: Truck,
                  title: "Entregas rápidas",
                  text: "Coordinamos la entrega para que llegue a tiempo.",
                },
                {
                  icon: Heart,
                  title: "Pensado para ellas",
                  text: "Alimento según especie, edad y tamaño de tu mascota.",
                },
              ]}
            />

            {/* Centro: cluster de productos + CTA (protagonista) */}
            <div className="order-first lg:order-2">
              {isLoading ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-lg shadow-card animate-pulse h-56 sm:h-80"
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
              ) : products.length === 0 ? (
                <div className="text-center py-16 card-sm bg-white">
                  <p className="text-ink-500 text-lg">
                    Pronto vas a ver nuestras novedades acá.
                  </p>
                  <Link href="/catalog" className="btn-primary inline-block mt-6">
                    Ver catálogo completo
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {/* "Leer Blog" oculto hasta Fase 3 (ver nota en /app/blog/page.tsx) */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/catalog" className="btn-primary text-center">
                  Ir al Catálogo
                </Link>
              </div>
            </div>

            {/* Columna 5 (derecha) */}
            <HomeInfoColumn
              heading="Comprá sin vueltas"
              className="lg:order-3"
              items={[
                {
                  icon: Smartphone,
                  title: "Pedí por WhatsApp",
                  text: "Coordinamos pago y entrega directo por chat.",
                },
                {
                  icon: CreditCard,
                  title: "Pagá como te quede cómodo",
                  text: "Efectivo o transferencia bancaria.",
                },
                {
                  icon: Clock,
                  title: "Atención cercana",
                  text: "Te respondemos rápido y te asesoramos sin costo.",
                },
              ]}
            />
          </div>

          {/* Slot ancho inferior (caja "1" más abajo) */}
          <div className="mt-12">
            <BannerSlot
              placement="home_promo_wide"
              className="w-full aspect-[3/1] object-cover"
              showCaption
              fallback={
                <PromoPlaceholder
                  icon={Tag}
                  size="lg"
                  variant="forest"
                  title="Precios que te convienen todo el mes"
                  text="Mirá el catálogo completo y aprovechá los descuentos vigentes."
                  cta="Ver catálogo completo"
                  className="w-full aspect-[4/3] sm:aspect-[3/1]"
                />
              }
            />
          </div>
        </div>
      </section>

      {/* ============ Video / anuncio destacado ============ */}
      <VideoShowcase />

      {/* ============ Footer ============ */}
      <footer className="bg-forest-900 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div>
            <p className="font-display text-xl font-bold text-lime-500">
              JMRaciones
            </p>
            <p className="text-white/70 text-sm mt-1 flex items-center justify-center sm:justify-start gap-1">
              <MapPin size={14} /> Alimentos para mascotas
            </p>
          </div>
          <nav className="flex gap-6 text-sm font-semibold">
            <Link href="/catalog" className="text-white hover:text-lime-500">
              Catálogo
            </Link>
            {/* Link a "Blog" oculto hasta Fase 3 (ver nota en /app/blog/page.tsx) */}
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-lime-500"
              >
                WhatsApp {formatWhatsapp(whatsappNumber)}
              </a>
            )}
          </nav>
        </div>
        <p className="text-white/50 text-xs text-center mt-8">
          &copy; 2026 JMRaciones. Todos los derechos reservados.
        </p>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

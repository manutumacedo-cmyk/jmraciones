"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Gift,
  Truck,
  ShieldCheck,
  Heart,
  Smartphone,
  CreditCard,
  Clock,
  MapPin,
} from "lucide-react";
import { Header } from "@/components/Header";
import { PromoStrip } from "@/components/PromoStrip";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { SocialProof } from "@/components/SocialProof";
import { BannerSlot } from "@/components/BannerSlot";
import { HomeInfoColumn } from "@/components/HomeInfoColumn";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import type { Product, ProductVariant } from "@/lib/types";

type ProductWithVariants = Product & { variants: ProductVariant[] };

const DEFAULT_HOME_FEATURED_LIMIT = 8;

export default function Home() {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { settings, isLoading: isLoadingSettings } = useSiteSettings();

  useEffect(() => {
    if (isLoadingSettings) return;
    const limit = Number(settings.home_featured_limit) || DEFAULT_HOME_FEATURED_LIMIT;
    fetch(`/api/products?featured=true&limit=${limit}&sort=newest`)
      .then((res) => res.json())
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

      {/* ============ HERO: slots superiores + headline + CTA ============ */}
      <section className="bg-gradient-to-b from-lime-100 to-cream-50 py-10 sm:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Banda superior de slots (cajas "1": izquierda / centro / derecha) */}
          <div className="grid gap-4 sm:grid-cols-3 mb-10">
            <BannerSlot
              placement="home_hero_left"
              className="w-full h-36 sm:h-40 object-cover"
              showCaption
            />
            <BannerSlot
              placement="home_hero_center"
              className="w-full h-36 sm:h-40 object-cover"
              showCaption
            />
            <BannerSlot
              placement="home_hero_right"
              className="w-full h-36 sm:h-40 object-cover"
              showCaption
            />
          </div>

          {/* Headline */}
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display text-4xl sm:text-6xl font-black text-forest-900 mb-4 leading-tight">
              Alimentos Premium para tus Mascotas
            </h1>
            <p className="font-body text-lg sm:text-xl text-ink-500 mb-8">
              Marcas confiables y de calidad para perros, gatos y más. Comprá
              fácil por WhatsApp o carrito online.
            </p>

            <div className="inline-flex items-center justify-center gap-2 bg-marigold-500 text-forest-900 px-6 py-3 rounded-full font-bold text-lg shadow-lg mb-8">
              <Gift size={22} />
              10% de descuento en tu primera compra
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/catalog" className="btn-primary text-center">
                Ir al Catálogo
              </Link>
              <Link href="/blog" className="btn-tertiary text-center">
                Leer Blog
              </Link>
            </div>
          </div>
        </div>
      </section>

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

              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/catalog" className="btn-primary text-center">
                  Ir al Catálogo
                </Link>
                <Link href="/blog" className="btn-tertiary text-center">
                  Leer Blog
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
                  title: "Pago online",
                  text: "Pagá con MercadoPago de forma segura al instante.",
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
              className="w-full h-40 sm:h-56 object-cover"
              showCaption
            />
          </div>
        </div>
      </section>

      {/* ============ Testimonios ============ */}
      <SocialProof />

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
            <Link href="/blog" className="text-white hover:text-lime-500">
              Blog
            </Link>
            <a
              href="https://wa.me/59891420496"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-lime-500"
            >
              WhatsApp
            </a>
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

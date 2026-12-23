/**
 * Hero — Encabezado del catálogo: titular, copy y descuento de bienvenida
 */

"use client";

import { Gift } from "lucide-react";
import { AnnouncementCarousel } from "./AnnouncementCarousel";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Hero() {
  const { settings } = useSiteSettings();
  const discountEnabled = settings.welcome_discount_enabled !== false;
  const discountPercent = settings.welcome_discount_percent ?? 10;

  return (
    <>
      <AnnouncementCarousel />
      <section className="bg-gradient-to-b from-lime-100 to-cream-50 py-12 sm:py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="font-display text-4xl sm:text-6xl font-black text-forest-900 mb-4 leading-tight">
            Alimentos Premium para tus Mascotas
          </h1>
          <p className="font-body text-lg sm:text-xl text-ink-500 mb-8 max-w-2xl mx-auto">
            Marcas confiables para perros y gatos. Armá tu pedido acá o
            escribinos por WhatsApp.
          </p>

          {/* Descuento de bienvenida (se prende/apaga desde el admin) */}
          {discountEnabled && (
          <div className="inline-block">
            <div className="relative flex items-center justify-center gap-2 bg-marigold-500 text-forest-900 px-6 py-3 rounded-full font-bold text-lg shadow-lg">
              <Gift size={22} />
              {discountPercent}% de descuento en tu primera compra
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
    </>
  );
}

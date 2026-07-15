/**
 * Hero — Section principal con headline, copy y stats
 */

import { Gift, Star } from "lucide-react";
import { AnnouncementCarousel } from "./AnnouncementCarousel";

export function Hero() {
  return (
    <>
      <AnnouncementCarousel />
      <section className="bg-gradient-to-b from-lime-100 to-cream-50 py-12 sm:py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="font-display text-4xl sm:text-6xl font-black text-forest-900 mb-4 leading-tight">
            Alimentos Premium para tus Mascotas
          </h1>
          <p className="font-body text-lg sm:text-xl text-ink-500 mb-8 max-w-2xl mx-auto">
            Descubre marcas confiables y de calidad. Perros, gatos y más. ¡Compra
            fácil por WhatsApp o carrito online!
          </p>

          {/* Descuento de bienvenida */}
          <div className="inline-block">
            <div className="relative flex items-center justify-center gap-2 bg-marigold-500 text-forest-900 px-6 py-3 rounded-full font-bold text-lg shadow-lg">
              <Gift size={22} />
              10% descuento en tu primer compra
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div className="card text-center">
            <div className="text-3xl sm:text-4xl font-bold text-lime-500 mb-2">
              50+
            </div>
            <p className="text-ink-500 text-sm font-semibold">Productos</p>
          </div>

          <div className="card text-center">
            <div className="text-3xl sm:text-4xl font-bold text-lime-500 mb-2">
              8
            </div>
            <p className="text-ink-500 text-sm font-semibold">Marcas Premium</p>
          </div>

          <div className="card text-center">
            <div className="text-3xl sm:text-4xl font-bold text-lime-500 mb-2">
              3
            </div>
            <p className="text-ink-500 text-sm font-semibold">Especies</p>
          </div>

          <div className="card text-center">
            <div className="flex justify-center text-lime-500 mb-2">
              <Star size={32} fill="currentColor" />
            </div>
            <p className="text-ink-500 text-sm font-semibold">Garantizado</p>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}

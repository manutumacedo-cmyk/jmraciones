/**
 * HomeHero — Portada de JM Agro: título, qué se vende y botón al catálogo.
 */

"use client";

import Link from "next/link";
import { useSiteSettings } from "@/hooks/useSiteSettings";

// "Veterinaria" no va hasta tener la habilitación del MGAP para vender remedios.
const AREAS = ["Raciones", "Manejo", "Ganadería"];

export function HomeHero() {
  const { settings } = useSiteSettings();
  const showDiscount = settings.welcome_discount_enabled === true;

  return (
    <section className="bg-forest-900 text-cream-50 px-4 pt-6 pb-12 sm:pt-12 sm:pb-20">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-white text-4xl sm:text-6xl lg:text-7xl leading-[1.05] mb-4 sm:mb-6">
          Todo para el campo y tus animales.
        </h1>
        <p className="text-lg sm:text-2xl leading-relaxed max-w-4xl mb-5 sm:mb-7">
          Alimentación, manejo y equipamiento agropecuario. Encontrá los productos que necesitás y
          consultá disponibilidad.
        </p>
        <ul className="flex flex-wrap gap-2 mb-6 sm:mb-8">
          {AREAS.map((area) => (
            <li key={area} className="bg-cream-50/15 font-semibold text-sm sm:text-base px-3 py-1 rounded-full">
              {area}
            </li>
          ))}
        </ul>
        <Link
          href="/catalog"
          className="block w-full bg-white text-forest-900 hover:bg-cream-50 hover:text-forest-900 font-bold text-base sm:text-lg uppercase text-center px-6 py-4 sm:py-5 rounded-lg transition-colors"
        >
          Ver catálogo de productos
        </Link>
        {showDiscount && (
          <p className="inline-block mt-4 bg-marigold-500 text-forest-900 font-bold text-sm px-3 py-1.5 rounded-sm">
            {settings.welcome_discount_percent}% menos en tu primera compra
          </p>
        )}
      </div>
    </section>
  );
}

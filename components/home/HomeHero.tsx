/**
 * HomeHero — Portada del inicio, armada como las publicaciones de Instagram:
 * verde arriba, crema abajo y las bolsas apoyadas sobre la división.
 */

"use client";

import Link from "next/link";
import { useSiteSettings } from "@/hooks/useSiteSettings";

// Solo marcas que están en el catálogo. En el celular entran las primeras cuatro.
const BAGS = [
  { file: "pro-plan", name: "Pro Plan" },
  { file: "biofresh", name: "Biofresh" },
  { file: "frost", name: "Frost" },
  { file: "maxine", name: "Maxine" },
  { file: "bionatural", name: "Bionatural" },
  { file: "matisse", name: "Matisse" },
];

export function HomeHero() {
  const { settings, whatsappNumber } = useSiteSettings();
  const showDiscount = settings.welcome_discount_enabled === true;

  return (
    <section className="bg-gradient-to-b from-forest-900 from-75% to-cream-100 to-75% px-4 pt-10 sm:pt-16 pb-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-cream-50 text-5xl sm:text-7xl lg:text-8xl leading-[0.98] mb-5">
          Ración para
          <br />
          perros y gatos
        </h1>
        <p className="text-cream-50 text-lg sm:text-2xl mb-7">
          Envíos a todo Uruguay. Pagás en efectivo, por transferencia o con Mercado Pago, débito o crédito.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mb-12 sm:mb-16">
          <Link href="/catalog" className="btn-on-dark">
            Ver catálogo y precios
          </Link>
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-on-dark"
          >
            Pedir por WhatsApp
          </a>
          {showDiscount && (
            <p className="self-start sm:self-center sm:ml-2 bg-marigold-500 text-forest-900 font-bold text-sm px-3 py-1.5 rounded-sm">
              {settings.welcome_discount_percent}% menos en tu primera compra
            </p>
          )}
        </div>

        <div className="flex items-end justify-between gap-3 sm:gap-6">
          {BAGS.map((bag, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={bag.file}
              src={`/brand/bolsa-${bag.file}.webp`}
              alt={`Bolsa de ${bag.name}`}
              className={`min-w-0 flex-1 h-auto drop-shadow-lg ${i > 3 ? "hidden sm:block" : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

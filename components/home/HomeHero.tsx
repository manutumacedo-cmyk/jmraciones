/**
 * HomeHero — Encabezado comercial del home: propuesta de venta + CTAs a la
 * izquierda, imagen o video grande (banner `home_hero_main`) a la derecha.
 */

"use client";

import Link from "next/link";
import { Gift, MessageCircle, ShieldCheck, Truck, PawPrint } from "lucide-react";
import { BannerSlot } from "@/components/BannerSlot";
import { PromoPlaceholder } from "./PromoPlaceholder";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const TRUST_POINTS = [
  { icon: ShieldCheck, text: "Marcas premium" },
  { icon: Truck, text: "Entrega coordinada" },
  { icon: MessageCircle, text: "Atención por WhatsApp" },
];

export function HomeHero() {
  const { settings, whatsappNumber } = useSiteSettings();

  const discountEnabled = settings.welcome_discount_enabled !== false;
  const discountPercent = settings.welcome_discount_percent ?? 10;

  return (
    <section className="bg-gradient-to-b from-lime-100 via-lime-100/60 to-cream-50 px-4 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto grid gap-8 lg:grid-cols-2 lg:items-center">
        {/* Copy de venta */}
        <div className="text-center lg:text-left">
          {discountEnabled && (
            <div className="inline-flex items-center gap-2 bg-marigold-500 text-forest-900 px-4 py-2 rounded-full font-bold text-sm shadow-card mb-5">
              <Gift size={18} aria-hidden />
              {discountPercent}% OFF en tu primera compra
            </div>
          )}

          <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black text-forest-900 leading-[1.05] mb-4">
            Alimentos premium para tus mascotas
          </h1>

          <p className="font-body text-lg text-ink-500 mb-6 max-w-lg mx-auto lg:mx-0">
            Las mejores marcas para perros, gatos y más, al mejor precio.
            Armá tu pedido en la web o escribinos por WhatsApp.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-6">
            <Link href="/catalog" className="btn-primary text-center">
              Ver catálogo y precios
            </Link>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tertiary inline-flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} aria-hidden />
                Pedir por WhatsApp
              </a>
            )}
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-start">
            {TRUST_POINTS.map((point) => (
              <li
                key={point.text}
                className="flex items-center gap-1.5 text-sm font-semibold text-forest-700"
              >
                <point.icon size={16} aria-hidden />
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Media grande: lo que el admin cargue en el slot, o una pieza de marca */}
        <BannerSlot
          placement="home_hero_main"
          className="w-full aspect-[4/3] object-cover"
          showCaption
          fallback={
            <PromoPlaceholder
              icon={PawPrint}
              size="lg"
              variant="forest"
              title="Todo para tu mascota, en un solo lugar"
              text="Raciones, snacks y accesorios de las marcas que ya conocés y confiás."
              cta="Explorar el catálogo"
              className="w-full aspect-[4/3]"
            />
          }
        />
      </div>
    </section>
  );
}

/**
 * VideoShowcase — Bloque de video/anuncio destacado (`home_video`) con copy
 * de venta al costado. Si no hay video cargado, la sección no se muestra
 * entera: en su lugar queda una pieza de marca en el mismo lugar.
 */

"use client";

import Link from "next/link";
import { MessageCircle, PlayCircle } from "lucide-react";
import { BannerSlot } from "@/components/BannerSlot";
import { PromoPlaceholder } from "./PromoPlaceholder";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function VideoShowcase() {
  const { whatsappNumber } = useSiteSettings();

  return (
    <section className="bg-forest-900 text-white px-4 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center">
        {/* Video / anuncio */}
        <BannerSlot
          placement="home_video"
          className="w-full aspect-video object-cover"
          videoControls
          showCaption
          fallback={
            <PromoPlaceholder
              icon={PlayCircle}
              size="lg"
              variant="forest"
              title="Conocé JMRaciones"
              text="Alimento de calidad, atención cercana y la comodidad de pedir desde el celular."
              cta="Ver productos"
              className="w-full aspect-video ring-1 ring-lime-500/20"
            />
          }
        />

        {/* Copy de venta */}
        <div className="text-center lg:text-left">
          <p className="text-lime-500 font-semibold text-sm uppercase tracking-wide mb-2">
            Comprá sin complicarte
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-4">
            Tu pedido listo en minutos
          </h2>
          <p className="text-white/70 text-lg mb-6">
            Elegí el alimento, confirmá el pedido y coordinamos la entrega.
            Pagás online con MercadoPago o por transferencia, como te quede
            más cómodo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <Link href="/catalog" className="btn-primary text-center">
              Ir al catálogo
            </Link>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border-2 border-lime-500 text-lime-500 font-semibold px-6 py-3 rounded-md hover:bg-lime-500 hover:text-forest-900 transition-colors duration-base"
              >
                <MessageCircle size={18} aria-hidden />
                Escribinos
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

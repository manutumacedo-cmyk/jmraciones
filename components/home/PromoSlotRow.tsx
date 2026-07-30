/**
 * PromoSlotRow — Las tres cajas promocionales del home
 * (`home_hero_left` / `home_hero_center` / `home_hero_right`).
 *
 * Cada una muestra lo que el admin cargue en Banners; si el slot está vacío
 * cae en una pieza de marca para que la fila nunca quede en blanco.
 */

import { Percent, Truck, MessageCircle, type LucideIcon } from "lucide-react";
import { BannerSlot } from "@/components/BannerSlot";
import { PromoPlaceholder } from "./PromoPlaceholder";

interface Slot {
  placement: string;
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
  cta: string;
  variant: "forest" | "lime" | "marigold";
}

const SLOTS: Slot[] = [
  {
    placement: "home_hero_left",
    icon: Percent,
    title: "Ofertas de la semana",
    text: "Descuentos en raciones seleccionadas.",
    href: "/catalog",
    cta: "Ver ofertas",
    variant: "marigold",
  },
  {
    placement: "home_hero_center",
    icon: Truck,
    title: "Entrega coordinada",
    text: "Arreglamos día y hora que te sirva.",
    href: "/catalog",
    cta: "Hacer pedido",
    variant: "lime",
  },
  {
    placement: "home_hero_right",
    icon: MessageCircle,
    title: "Te asesoramos gratis",
    text: "¿No sabés qué darle? Escribinos.",
    href: "/catalog",
    cta: "Consultar",
    variant: "forest",
  },
];

export function PromoSlotRow() {
  return (
    <section className="bg-cream-50 px-4 pt-8">
      <div className="max-w-7xl mx-auto grid gap-4 sm:grid-cols-3">
        {SLOTS.map((slot) => (
          <BannerSlot
            key={slot.placement}
            placement={slot.placement}
            className="w-full aspect-[21/9] object-cover"
            showCaption
            fallback={
              <PromoPlaceholder
                icon={slot.icon}
                title={slot.title}
                text={slot.text}
                href={slot.href}
                cta={slot.cta}
                variant={slot.variant}
                className="w-full aspect-[21/9]"
              />
            }
          />
        ))}
      </div>
    </section>
  );
}

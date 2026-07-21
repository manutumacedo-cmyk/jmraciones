/**
 * PromoStrip — Marquee animado con beneficios
 * Se repite infinitamente scrolleando
 */

import { BadgeCheck, Truck, Heart, Smartphone, type LucideIcon } from "lucide-react";

export function PromoStrip() {
  const uniquePromos: { icon: LucideIcon; text: string }[] = [
    { icon: BadgeCheck, text: "Marcas confiables y premium" },
    { icon: Truck, text: "Entregas rápidas" },
    { icon: Heart, text: "Alimentos de calidad garantizada" },
    { icon: Smartphone, text: "Compra fácil por WhatsApp" },
  ];
  // Duplicado exacto del set completo: translateX(-50%) debe caer justo
  // donde termina la primera copia y empieza la segunda, para que el loop
  // no salte ni se "reinicie" visualmente.
  const promos = [...uniquePromos, ...uniquePromos];

  return (
    <div className="bg-gradient-to-r from-forest-900 via-forest-700 to-forest-900 text-white py-3 overflow-hidden">
      <div className="flex gap-8 animate-scroll w-max">
        {promos.map((promo, i) => (
          <div
            key={i}
            className="flex-shrink-0 flex items-center gap-2 font-semibold text-sm sm:text-base whitespace-nowrap"
          >
            <promo.icon size={16} />
            {promo.text}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll {
          animation: scroll 20s linear infinite;
        }
      `}</style>
    </div>
  );
}

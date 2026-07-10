/**
 * PromoStrip — Marquee animado con beneficios
 * Se repite infinitamente scrolleando
 */

export function PromoStrip() {
  const promos = [
    "✅ Marcas confiables y premium",
    "🚚 Entregas rápidas",
    "💚 Alimentos de calidad garantizada",
    "📱 Compra fácil por WhatsApp",
    "✅ Marcas confiables y premium", // Repetido para efecto marquee continuo
  ];

  return (
    <div className="bg-gradient-to-r from-forest-900 via-forest-700 to-forest-900 text-white py-3 overflow-hidden">
      <div className="flex gap-8 animate-scroll">
        {promos.map((promo, i) => (
          <div
            key={i}
            className="flex-shrink-0 font-semibold text-sm sm:text-base whitespace-nowrap"
          >
            {promo}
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

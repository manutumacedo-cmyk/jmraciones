/**
 * AnnouncementCarousel — Carousel auto-play de anuncios/promociones
 * Incluye: indicadores de slide, botones prev/next, auto-play cada 5s
 */

"use client";

import { useState, useEffect } from "react";

interface Announcement {
  id: number;
  emoji: string;
  title: string;
  description: string;
}

const announcements: Announcement[] = [
  {
    id: 1,
    emoji: "🚚",
    title: "Envío Gratis Montevideo",
    description: "Compras mayores a $3.000 incluyen envío gratis",
  },
  {
    id: 2,
    emoji: "🎁",
    title: "Descuentos hasta -25%",
    description: "Promociones especiales en marcas seleccionadas",
  },
  {
    id: 3,
    emoji: "⭐",
    title: "30+ Marcas Premium",
    description: "Las mejores marcas de alimentos para mascotas",
  },
  {
    id: 4,
    emoji: "💬",
    title: "Compra por WhatsApp",
    description: "Elige entre efectivo, transferencia o MercadoPago",
  },
];

export function AnnouncementCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % announcements.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoplay]);

  const goToPrevious = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + announcements.length) % announcements.length
    );
    setAutoplay(false);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % announcements.length);
    setAutoplay(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setAutoplay(false);
    // Reiniciar autoplay después de 10s
    setTimeout(() => setAutoplay(true), 10000);
  };

  const current = announcements[currentSlide];

  return (
    <div className="bg-gradient-to-r from-forest-700 to-forest-900 text-white py-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        {/* Carousel Container */}
        <div className="flex items-center gap-4 justify-between">
          {/* Prev Button */}
          <button
            onClick={goToPrevious}
            className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors min-h-10 min-w-10"
            aria-label="Anuncio anterior"
          >
            ←
          </button>

          {/* Slide Content */}
          <div className="flex-1 text-center transition-opacity duration-base">
            <div className="text-4xl mb-2">{current.emoji}</div>
            <h3 className="font-display text-xl font-bold mb-1">
              {current.title}
            </h3>
            <p className="text-white/80 text-sm">{current.description}</p>
          </div>

          {/* Next Button */}
          <button
            onClick={goToNext}
            className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors min-h-10 min-w-10"
            aria-label="Próximo anuncio"
          >
            →
          </button>
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center gap-2 mt-4">
          {announcements.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-base ${
                index === currentSlide
                  ? "w-6 bg-lime-500"
                  : "w-2 bg-white/40 hover:bg-white/60"
              }`}
              aria-label={`Ir al anuncio ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

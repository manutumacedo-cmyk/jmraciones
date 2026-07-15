/**
 * AnnouncementCarousel — Carousel auto-play de banners (placement="hero")
 * Los banners se administran en /admin/banners; soporta imagen o video corto.
 * Incluye: indicadores de slide, botones prev/next, auto-play cada 5s
 */

"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AdminEditLink } from "./AdminEditLink";

interface Banner {
  id: number;
  image_url: string;
  media_type: "image" | "video";
  title: string | null;
  subtitle: string | null;
  link_url: string | null;
}

export function AnnouncementCarousel() {
  const { isAdmin } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    fetch("/api/banners?placement=hero")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBanners(data.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!autoplay || banners.length < 2) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoplay, banners.length]);

  if (banners.length === 0) {
    if (!isAdmin) return null;
    return (
      <div className="bg-forest-900/5 border border-dashed border-forest-900/20 py-6 text-center">
        <p className="text-sm text-ink-500 mb-2">
          No hay banners en el carrusel principal todavía.
        </p>
        <AdminEditLink
          href="/admin/banners"
          label="+ Agregar banner"
          className="!static !bg-forest-900 inline-flex"
        />
      </div>
    );
  }

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
    setAutoplay(false);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
    setAutoplay(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setAutoplay(false);
    setTimeout(() => setAutoplay(true), 10000);
  };

  const current = banners[currentSlide];

  const content = (
    <div className="flex-1 text-center transition-opacity duration-base">
      {current.media_type === "video" ? (
        <video
          src={current.image_url}
          autoPlay
          loop
          muted
          playsInline
          className="w-full max-w-md h-32 sm:h-40 object-cover rounded-lg mx-auto mb-3"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={current.image_url}
          alt={current.title || ""}
          className="w-full max-w-md h-32 sm:h-40 object-cover rounded-lg mx-auto mb-3"
        />
      )}
      {current.title && (
        <h3 className="font-display text-xl font-bold mb-1">{current.title}</h3>
      )}
      {current.subtitle && (
        <p className="text-white/80 text-sm">{current.subtitle}</p>
      )}
    </div>
  );

  return (
    <div className="bg-gradient-to-r from-forest-700 to-forest-900 text-white py-6 relative overflow-hidden">
      <AdminEditLink href="/admin/banners" className="absolute top-3 right-3" />
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-4 justify-between">
          <button
            onClick={goToPrevious}
            className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors min-h-10 min-w-10"
            aria-label="Anuncio anterior"
          >
            ←
          </button>

          {current.link_url ? (
            <a href={current.link_url} className="flex-1">
              {content}
            </a>
          ) : (
            content
          )}

          <button
            onClick={goToNext}
            className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors min-h-10 min-w-10"
            aria-label="Próximo anuncio"
          >
            →
          </button>
        </div>

        {banners.length > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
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
        )}
      </div>
    </div>
  );
}

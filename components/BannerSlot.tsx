/**
 * BannerSlot — Slot individual de imagen/video para la home.
 *
 * Cada slot pide sus banners a `/api/banners?placement=X` y los rota entre sí
 * (varias imágenes intercaladas). Un video suelto queda estático porque, si el
 * slot tiene menos de 2 banners, no hay nada a lo que rotar.
 *
 * Extrae en un solo lugar la lógica de fetch + rotación (antes duplicada en
 * AnnouncementCarousel) para poder reutilizarla en múltiples cajas pequeñas.
 */

"use client";

import { useEffect, useState, type ReactNode } from "react";

interface Banner {
  id: number;
  image_url: string;
  media_type: "image" | "video";
  title: string | null;
  subtitle: string | null;
  link_url: string | null;
}

interface BannerSlotProps {
  placement: string;
  /** Clases aplicadas al media (img/video). Controla tamaño y encuadre. */
  className?: string;
  intervalMs?: number;
  showCaption?: boolean;
  /**
   * Qué mostrar mientras el slot no tenga banners cargados. Sin esto el slot
   * desaparece y deja un hueco en blanco en la página.
   */
  fallback?: ReactNode;
  /** Mostrar controles del video (para el video destacado, con audio). */
  videoControls?: boolean;
}

export function BannerSlot({
  placement,
  className = "w-full h-40 object-cover",
  intervalMs = 6000,
  showCaption = false,
  fallback = null,
  videoControls = false,
}: BannerSlotProps) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(`/api/banners?placement=${placement}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) setBanners(data.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [placement]);

  // Rotación entre slides. Con menos de 2 banners (ej. un solo video) queda estático.
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [banners.length, intervalMs]);

  if (banners.length === 0) return <>{fallback}</>;

  const current = banners[index % banners.length];

  const media =
    current.media_type === "video" ? (
      <video
        src={current.image_url}
        autoPlay={!videoControls}
        controls={videoControls}
        loop
        muted
        playsInline
        className={`${className} rounded-lg`}
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={current.image_url}
        alt={current.title || ""}
        className={`${className} rounded-lg`}
      />
    );

  const inner = (
    <div className="relative overflow-hidden rounded-lg shadow-card transition-opacity duration-base">
      {media}
      {showCaption && (current.title || current.subtitle) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-900/80 to-transparent p-3 text-white">
          {current.title && (
            <p className="font-display font-bold text-sm leading-tight">
              {current.title}
            </p>
          )}
          {current.subtitle && (
            <p className="text-xs text-white/80">{current.subtitle}</p>
          )}
        </div>
      )}

      {banners.length > 1 && (
        <div className="absolute top-2 right-2 flex gap-1">
          {banners.map((banner, i) => (
            <span
              key={banner.id}
              className={`h-1.5 rounded-full transition-all duration-base ${
                i === index % banners.length
                  ? "w-4 bg-white"
                  : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  return current.link_url ? (
    <a href={current.link_url} className="block">
      {inner}
    </a>
  ) : (
    inner
  );
}

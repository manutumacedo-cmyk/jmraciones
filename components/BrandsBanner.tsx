/**
 * BrandsBanner — Tira horizontal de imágenes o videos cortos administrados
 * en /admin/banners, reutilizable para cualquier placement ("brands", "promo").
 */

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AdminEditLink } from "./AdminEditLink";

interface Banner {
  id: number;
  image_url: string;
  media_type: "image" | "video";
  title: string | null;
  link_url: string | null;
}

interface BrandsBannerProps {
  placement: "brands" | "promo";
  title: string;
}

export function BrandsBanner({ placement, title }: BrandsBannerProps) {
  const { isAdmin } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    fetch(`/api/banners?placement=${placement}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBanners(data.data);
      })
      .catch(() => {});
  }, [placement]);

  if (banners.length === 0) {
    if (!isAdmin) return null;
    return (
      <div className="bg-forest-900/5 border border-dashed border-forest-900/20 py-6 text-center">
        <p className="text-sm text-ink-500 mb-2">
          No hay banners para &quot;{title}&quot; todavía.
        </p>
        <AdminEditLink href="/admin/banners" label="+ Agregar banner" className="!static inline-flex" />
      </div>
    );
  }

  return (
    <section className="py-10 bg-white px-4 relative">
      <AdminEditLink href="/admin/banners" className="absolute top-3 right-3" />
      <div className="max-w-7xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-forest-900 mb-6 text-center">
          {title}
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
          {banners.map((banner) => {
            const media =
              banner.media_type === "video" ? (
                <video
                  src={banner.image_url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-40 h-28 sm:w-48 sm:h-32 object-cover rounded-lg flex-shrink-0 snap-center"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={banner.image_url}
                  alt={banner.title || ""}
                  className="w-40 h-28 sm:w-48 sm:h-32 object-cover rounded-lg flex-shrink-0 snap-center"
                />
              );

            return banner.link_url ? (
              <a key={banner.id} href={banner.link_url} className="flex-shrink-0">
                {media}
              </a>
            ) : (
              <div key={banner.id}>{media}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

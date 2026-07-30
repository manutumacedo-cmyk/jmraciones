/**
 * PromoPlaceholder — Relleno de marca para un slot de banner sin contenido.
 *
 * Los slots del home desaparecen cuando el admin todavía no cargó una imagen,
 * y eso deja la página en blanco. En vez de un hueco, se muestra una pieza
 * gráfica que sigue vendiendo (mensaje + CTA), así el home nunca se ve vacío.
 */

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type Variant = "forest" | "lime" | "marigold";

interface PromoPlaceholderProps {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  cta?: string;
  variant?: Variant;
  /** "lg" para los bloques grandes (hero, franjas), "sm" para las cajas chicas. */
  size?: "lg" | "sm";
  className?: string;
}

const VARIANTS: Record<Variant, { surface: string; watermark: string; body: string; cta: string }> = {
  forest: {
    surface: "bg-gradient-to-br from-forest-900 via-forest-700 to-forest-600 text-white",
    watermark: "text-lime-500/20",
    body: "text-white/80",
    cta: "bg-lime-500 text-forest-900",
  },
  lime: {
    surface: "bg-gradient-to-br from-lime-500 to-lime-600 text-forest-900",
    watermark: "text-forest-900/15",
    body: "text-forest-900/75",
    cta: "bg-forest-900 text-lime-500",
  },
  marigold: {
    surface: "bg-gradient-to-br from-marigold-500 to-marigold-600 text-forest-900",
    watermark: "text-forest-900/15",
    body: "text-forest-900/75",
    cta: "bg-forest-900 text-white",
  },
};

export function PromoPlaceholder({
  icon: Icon,
  title,
  text,
  href = "/catalog",
  cta,
  variant = "forest",
  size = "sm",
  className = "",
}: PromoPlaceholderProps) {
  const styles = VARIANTS[variant];
  const isLarge = size === "lg";

  return (
    <Link
      href={href}
      className={`group relative flex flex-col justify-center overflow-hidden rounded-lg shadow-card hover:shadow-card-hover transition-shadow duration-base ${styles.surface} ${className}`}
    >
      {/* Marca de agua decorativa */}
      <Icon
        size={isLarge ? 190 : 110}
        className={`absolute -right-5 -top-5 rotate-12 transition-transform duration-base group-hover:scale-110 ${styles.watermark}`}
        aria-hidden
      />

      <div className={`relative ${isLarge ? "p-6 sm:p-8" : "p-4"}`}>
        <p
          className={`font-display font-bold leading-tight ${
            isLarge ? "text-2xl sm:text-3xl mb-2" : "text-lg mb-1"
          }`}
        >
          {title}
        </p>
        <p
          className={`${styles.body} ${
            isLarge ? "text-base mb-5 max-w-sm" : "text-sm"
          }`}
        >
          {text}
        </p>
        {cta && (
          <span
            className={`inline-flex items-center gap-1 font-semibold rounded-md ${styles.cta} ${
              isLarge ? "px-5 py-2.5 text-base" : "px-3 py-1.5 text-xs mt-3"
            }`}
          >
            {cta}
            <span aria-hidden>→</span>
          </span>
        )}
      </div>
    </Link>
  );
}

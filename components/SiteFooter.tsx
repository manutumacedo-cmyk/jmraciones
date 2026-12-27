/**
 * SiteFooter — Pie de la tienda. Repite la franja de cierre de las
 * publicaciones: envíos y WhatsApp.
 */

"use client";

import Link from "next/link";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { formatWhatsapp } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";

export function SiteFooter() {
  const { whatsappNumber } = useSiteSettings();
  const linkClass = "text-cream-50 hover:text-cream-50 hover:underline underline-offset-4";

  return (
    <footer className="bg-forest-900 text-cream-50 px-4 pt-12 pb-24 sm:pb-12">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-8">
        <div>
          <BrandLogo variant="crema" className="h-20 mb-6" />
          <p className="font-bold text-lg">Envíos a todo Uruguay</p>
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} font-bold text-lg`}
          >
            WhatsApp {formatWhatsapp(whatsappNumber)}
          </a>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 font-semibold text-sm">
          <Link href="/catalog" className={linkClass}>Catálogo</Link>
          <a
            href="https://www.instagram.com/jmraciones_uy/"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Instagram
          </a>
          <Link href="/terms" className={linkClass}>Términos y condiciones</Link>
          <Link href="/privacidad" className={linkClass}>Privacidad</Link>
          <Link href="/login" className={linkClass}>Administración</Link>
        </nav>
      </div>
    </footer>
  );
}

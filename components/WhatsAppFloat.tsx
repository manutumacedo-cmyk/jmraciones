/**
 * WhatsAppFloat — Botón fijo de WhatsApp en las páginas de la tienda.
 * No aparece en el admin, el checkout ni la ficha de producto (que ya tiene su
 * propio botón de WhatsApp): ahí taparía acciones.
 */

"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const HIDDEN_ON = ["/admin", "/checkout", "/login", "/signup", "/catalog/"];

export function WhatsAppFloat() {
  const pathname = usePathname();
  const { whatsappNumber } = useSiteSettings();

  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

  return (
    <a
      href={`https://wa.me/${whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-forest-700 text-white px-4 py-3 font-semibold text-sm shadow-lg hover:bg-forest-700 transition-colors"
    >
      <MessageCircle size={20} aria-hidden />
      Pedí por WhatsApp
    </a>
  );
}

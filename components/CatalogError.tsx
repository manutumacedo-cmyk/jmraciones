/**
 * CatalogError — Se muestra cuando el catálogo no carga, para no perder la
 * venta: ofrece seguir el pedido por WhatsApp.
 */

"use client";

import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { formatWhatsapp } from "@/lib/utils";

export function CatalogError() {
  const { whatsappNumber } = useSiteSettings();
  const text = encodeURIComponent("Hola! Quería consultar precios y stock.");

  return (
    <div className="text-center py-12">
      <p className="text-ink-500 text-lg mb-6">
        Estamos actualizando el catálogo. Escribinos y te pasamos precio y stock.
      </p>
      <a
        href={`https://wa.me/${whatsappNumber}?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary inline-flex items-center gap-2"
      >
        <MessageCircle size={18} aria-hidden />
        WhatsApp {formatWhatsapp(whatsappNumber)}
      </a>
    </div>
  );
}

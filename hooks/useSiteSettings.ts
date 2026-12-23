/**
 * useSiteSettings — Configuración pública (WhatsApp, descuentos, marca)
 * cargada desde /admin/settings vía /api/settings.
 */

"use client";

import { useEffect, useState } from "react";
import { resolveWhatsapp } from "@/lib/utils";

interface SiteSettings {
  admin_whatsapp?: string;
  welcome_discount_enabled?: boolean;
  welcome_discount_percent?: number;
  transfer_enabled?: boolean;
  shipping_enabled?: boolean;
  free_shipping_threshold?: number;
  site_logo_url?: string;
  site_primary_color?: string;
  seller_name?: string;
  seller_description?: string;
  home_featured_limit?: number;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setSettings(data.data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const whatsappNumber = resolveWhatsapp(settings.admin_whatsapp);

  return { settings, isLoading, whatsappNumber };
}

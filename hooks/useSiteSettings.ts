/**
 * useSiteSettings — Configuración pública (WhatsApp, banco, descuentos, marca)
 * cargada desde /admin/settings vía /api/settings.
 */

"use client";

import { useEffect, useState } from "react";

// Número del negocio: se usa si la configuración no cargó o está vacía, para que
// el botón de WhatsApp nunca desaparezca.
const DEFAULT_WHATSAPP = "59891420496";

interface SiteSettings {
  admin_whatsapp?: string;
  welcome_discount_enabled?: boolean;
  welcome_discount_percent?: number;
  shipping_enabled?: boolean;
  free_shipping_threshold?: number;
  bank_name?: string;
  bank_account?: string;
  bank_account_holder?: string;
  bank_account_ci?: string;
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

  const whatsappNumber = (settings.admin_whatsapp || "").replace(/\D/g, "") || DEFAULT_WHATSAPP;

  return { settings, isLoading, whatsappNumber };
}

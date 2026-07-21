/**
 * Configuración del sitio (tabla "settings", clave/valor)
 */

import { supabaseAdmin } from "../supabase";

/**
 * Obtener configuración del admin
 */
export async function getSettings() {
  const admin = supabaseAdmin();
  const { data, error } = await admin.from("settings").select("*");

  if (error) {
    throw new Error(`Failed to fetch settings: ${error.message}`);
  }

  // Convertir a objeto
  const settings: Record<string, string | boolean | number> = {};
  (data || []).forEach((setting: any) => {
    const key = setting.key;
    let value: any = setting.value;

    // Parsear valores especiales
    if (value === "true") value = true;
    else if (value === "false") value = false;
    else if (value !== "" && !isNaN(value)) value = Number(value);

    settings[key] = value;
  });

  return settings;
}

/**
 * Subconjunto de settings seguro para exponer públicamente (checkout,
 * landing). Excluye datos internos como n8n_webhook_url.
 */
const PUBLIC_SETTINGS_KEYS = [
  "welcome_discount_enabled",
  "welcome_discount_percent",
  "admin_whatsapp",
  "shipping_enabled",
  "free_shipping_threshold",
  "bank_name",
  "bank_account",
  "bank_account_holder",
  "bank_account_ci",
  "site_logo_url",
  "site_primary_color",
  "seller_name",
  "seller_description",
  "home_featured_limit",
] as const;

export async function getPublicSettings() {
  const settings = await getSettings();
  const publicSettings: Record<string, string | boolean | number> = {};
  for (const key of PUBLIC_SETTINGS_KEYS) {
    if (key in settings) publicSettings[key] = settings[key];
  }
  return publicSettings;
}

/**
 * Actualizar configuración del admin
 */
export async function updateSettings(
  updates: Record<string, string | boolean | number>
) {
  const admin = supabaseAdmin();

  // Actualizar cada setting
  for (const [key, value] of Object.entries(updates)) {
    const stringValue = String(value);
    const { error } = await admin
      .from("settings")
      .upsert({
        key,
        value: stringValue,
        updated_at: new Date().toISOString(),
      })
      .eq("key", key);

    if (error) {
      throw new Error(`Failed to update setting ${key}: ${error.message}`);
    }
  }

  return updates;
}

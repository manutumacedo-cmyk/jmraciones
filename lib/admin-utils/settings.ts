/**
 * Configuración del sitio (tabla "settings", clave/valor)
 */

import { supabaseAdmin } from "../supabase";

// Claves cuyo valor debe interpretarse como boolean/number. Todo lo que no
// esté acá (admin_whatsapp, bank_account, bank_account_ci, etc.) se deja
// como string, aunque sean solo dígitos: adivinar el tipo con
// `!isNaN(value)` convertía números de teléfono como "+59891420496" en un
// JS Number, y entonces `.replace()` en el cliente (useSiteSettings)
// explotaba con "replace is not a function".
const BOOLEAN_SETTINGS_KEYS = new Set([
  "welcome_discount_enabled",
  "shipping_enabled",
]);

const NUMBER_SETTINGS_KEYS = new Set([
  "welcome_discount_percent",
  "free_shipping_threshold",
  "home_featured_limit",
]);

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
    const rawValue = setting.value;

    if (BOOLEAN_SETTINGS_KEYS.has(key)) {
      settings[key] = rawValue === "true";
    } else if (NUMBER_SETTINGS_KEYS.has(key)) {
      settings[key] = Number(rawValue);
    } else {
      settings[key] = rawValue;
    }
  });

  return settings;
}

/**
 * Subconjunto de settings seguro para exponer públicamente (checkout,
 * landing). Excluye datos internos como n8n_webhook_url y los bancarios: esos se
 * entregan solo al crear un pedido por transferencia, con sesión iniciada.
 */
const PUBLIC_SETTINGS_KEYS = [
  "welcome_discount_enabled",
  "welcome_discount_percent",
  "admin_whatsapp",
  "shipping_enabled",
  "free_shipping_threshold",
  "site_logo_url",
  "site_primary_color",
  "seller_name",
  "seller_description",
  "home_featured_limit",
] as const;

export async function getPublicSettings() {
  const settings = await getSettings();
  // Sin cuenta cargada, la tienda no ofrece pagar por transferencia directa.
  const publicSettings: Record<string, string | boolean | number> = {
    transfer_enabled: Boolean(settings.bank_account),
  };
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
    // onConflict: "key" — "key" (no "id", el PK) es la columna UNIQUE de esta
    // tabla. Sin esto, upsert() apunta al PK por defecto, no encuentra
    // conflicto (nunca mandamos "id") y el insert intenta duplicar una
    // "key" ya existente: no actualiza nada. Encadenar .eq("key", key) como
    // se hacía antes tampoco alcanza para que el upsert resuelva por esa
    // columna.
    const { error } = await admin
      .from("settings")
      .upsert(
        {
          key,
          value: stringValue,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) {
      throw new Error(`Failed to update setting ${key}: ${error.message}`);
    }
  }

  return updates;
}

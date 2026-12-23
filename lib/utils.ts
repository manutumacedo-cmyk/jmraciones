import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency = "UYU"): string {
  return new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Generate order code: ORD-<timestamp>
 */
export function generateOrderCode(): string {
  return `ORD-${Date.now()}`;
}

/**
 * Turn a display name into a URL/slug-safe string: lowercase, ASCII,
 * dash-separated (matches the slug regex used by productSchema/categorySchema/
 * brandSchema in lib/admin-utils.ts).
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quitar acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Sanitize a `?redirect=` query param before passing it to router.push().
 * Only relative internal paths are allowed (must start with "/" and not "//")
 * to prevent an open redirect (e.g. ?redirect=https://phishing-site.com or
 * ?redirect=//phishing-site.com).
 */
export function getSafeRedirect(
  redirectParam: string | null | undefined,
  fallback = "/catalog"
): string {
  if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
    return redirectParam;
  }
  return fallback;
}

/** Muestra un número uruguayo en formato local: 59891420496 → 091 420 496. */
export function formatWhatsapp(number: string): string {
  const match = number.match(/^598(\d{2})(\d{3})(\d{3})$/);
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : number;
}

const DEFAULT_WHATSAPP = "59891420496";

/**
 * Número de WhatsApp del negocio listo para wa.me. Si la configuración no cargó
 * o quedó incompleta usa el número de siempre: un link roto es un pedido perdido.
 */
export function resolveWhatsapp(configured: unknown): string {
  const digits = String(configured ?? "").replace(/\D/g, "");
  return digits.length >= 11 ? digits : DEFAULT_WHATSAPP;
}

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

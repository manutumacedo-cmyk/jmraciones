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
 * Generate order code: ORD-XXXXXX
 */
export function generateOrderCode(): string {
  const random = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, "0");
  return `ORD-${random}`;
}

/**
 * Generate discount code: WELCOME10
 */
export function generateDiscountCode(prefix = "WELCOME", suffix = ""): string {
  return `${prefix}${suffix}`.toUpperCase();
}

/**
 * Check if user is admin (based on email pattern or role)
 */
export function isAdmin(email?: string): boolean {
  if (!email) return false;
  // TODO: implement actual admin check based on database role
  return email.endsWith("@jmraciones.com") || email === "manutumacedo@gmail.com";
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Calculate discount amount
 */
export function calculateDiscount(
  subtotal: number,
  percentage?: number,
  fixedAmount?: number
): number {
  if (percentage) {
    return (subtotal * percentage) / 100;
  }
  if (fixedAmount) {
    return Math.min(fixedAmount, subtotal);
  }
  return 0;
}

/**
 * Calculate total with tax (if applicable in future)
 */
export function calculateTotal(
  subtotal: number,
  discount: number,
  taxRate = 0
): number {
  const afterDiscount = subtotal - discount;
  const tax = (afterDiscount * taxRate) / 100;
  return Math.round((afterDiscount + tax) * 100) / 100;
}

/**
 * Get product URL slug
 */
export function getProductUrl(productSlug: string): string {
  return `/catalog/${productSlug}`;
}

/**
 * Get admin URL
 */
export function getAdminUrl(path: string): string {
  return `/admin${path.startsWith("/") ? path : "/" + path}`;
}

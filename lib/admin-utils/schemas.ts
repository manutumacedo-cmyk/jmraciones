/**
 * Schemas de validación (zod) para los endpoints de admin
 */

import { z } from "zod";

export const updateOrderStatusSchema = z.object({
  order_id: z.number().positive("Order ID must be positive"),
  new_status: z.enum([
    "pending_payment",
    "confirmed",
    "paid",
    "shipped",
    "delivered",
    "cancelled",
  ] as const),
  reason: z.string().optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const settingsUpdateSchema = z.object({
  welcome_discount_enabled: z.boolean().optional(),
  welcome_discount_percent: z.number().min(0).max(100).optional(),
  admin_whatsapp: z
    .string()
    .regex(/^\+\d{1,15}$/, "WhatsApp number must start with + and contain only digits")
    .optional(),
  shipping_enabled: z.boolean().optional(),
  free_shipping_threshold: z.number().min(0).optional(),
  bank_name: z.string().optional(),
  bank_account: z.string().optional(),
  bank_account_holder: z.string().optional(),
  bank_account_ci: z.string().optional(),
  n8n_webhook_url: z.string().url("Must be a valid URL").optional(),
  home_featured_limit: z.number().int().min(1).max(50).optional(),
  // Branding: editable desde el admin sin tocar código (logo, color, texto del vendedor)
  site_logo_url: z.string().url("Must be a valid URL").optional(),
  site_primary_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color like #A8D93B")
    .optional(),
  seller_name: z.string().optional(),
  seller_description: z.string().optional(),
});

export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;

export const bannerSchema = z.object({
  image_url: z.string().url("Must be a valid URL"),
  media_type: z.enum(["image", "video"]).optional(),
  // placement es TEXT libre en la DB (sin CHECK constraint) — el admin agrega
  // ubicaciones nuevas libremente (ver PLACEMENT_LABELS en app/admin/banners/page.tsx),
  // así que este schema no debe fijar un enum cerrado.
  placement: z.string().min(1).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  link_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sort_order: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

export type BannerInput = z.infer<typeof bannerSchema>;

export const productSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, dash-separated"),
  name: z.string().min(1),
  description: z.string().optional(),
  category_id: z.number().int().positive(),
  brand_id: z.number().int().positive().optional().nullable(),
  base_price: z.number().min(0),
  discount_percent: z.number().int().min(0).max(100).optional().nullable(),
  image_url: z.string().url().optional().nullable().or(z.literal("")),
  media_type: z.enum(["image", "video"]).optional(),
  sku: z.string().optional(),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  sort_order: z.number().int().optional(),
});

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, dash-separated"),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export const categoryUpdateSchema = categorySchema.partial();

export const brandSchema = z.object({
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, dash-separated"),
});

export type BrandInput = z.infer<typeof brandSchema>;
export const brandUpdateSchema = brandSchema.partial();

export const variantSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  price: z.number().min(0),
  cost_price: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0).optional(),
  weight_kg: z.number().min(0).optional().nullable(),
  image_url: z.string().url().optional().nullable().or(z.literal("")),
  media_type: z.enum(["image", "video"]).optional(),
  attributes: z.record(z.string()).optional(),
});

export type VariantInput = z.infer<typeof variantSchema>;

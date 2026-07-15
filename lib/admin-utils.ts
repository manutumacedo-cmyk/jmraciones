/**
 * Admin Utils — Funciones y schemas de validación para admin
 */

import { z } from "zod";
import type { Database } from "./database.types";
import { supabaseAdmin } from "./supabase";

// ============================================================================
// SCHEMAS DE VALIDACIÓN
// ============================================================================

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

export const brandSchema = z.object({
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, dash-separated"),
});

export type BrandInput = z.infer<typeof brandSchema>;

export const variantSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  price: z.number().min(0),
  stock: z.number().int().min(0).optional(),
  weight_kg: z.number().min(0).optional().nullable(),
  image_url: z.string().url().optional().nullable().or(z.literal("")),
  media_type: z.enum(["image", "video"]).optional(),
  attributes: z.record(z.string()).optional(),
});

export type VariantInput = z.infer<typeof variantSchema>;

// ============================================================================
// ADMIN HELPERS
// ============================================================================

/**
 * Obtener usuario actual y verificar que sea admin
 */
export async function getAdminUser(userId: string) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data || data.role !== "admin") {
    throw new Error("Unauthorized: admin access required");
  }

  return data;
}

/**
 * Valida el header Authorization de una request de admin y devuelve el
 * usuario ya verificado como admin. Centraliza el boilerplate repetido en
 * cada API route de /api/admin/*.
 */
export async function requireAdmin(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    throw new Error("Unauthorized: missing token");
  }

  const token = authHeader.replace("Bearer ", "");
  const admin = supabaseAdmin();

  // getUser(token) valida el JWT de sesión; getUserById espera un UUID,
  // no un access_token, y siempre fallaba con "Expected parameter to be UUID".
  const {
    data: { user },
    error: authError,
  } = await admin.auth.getUser(token);

  if (authError || !user) {
    throw new Error("Unauthorized: invalid token");
  }

  return getAdminUser(user.id);
}

/**
 * Obtener órdenes con filtros y paginación
 */
export async function getOrders(
  filters?: {
    status?: string;
    search?: string;
    from_date?: string;
    to_date?: string;
    limit?: number;
    offset?: number;
  }
) {
  let query = supabaseAdmin()
    .from("orders")
    .select(
      `
      id,
      order_code,
      user_id,
      status,
      total,
      subtotal,
      discount_applied,
      payment_method,
      whatsapp_confirmed,
      created_at,
      updated_at,
      users (
        id,
        email,
        full_name,
        phone
      )
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.from_date) {
    query = query.gte("created_at", filters.from_date);
  }

  if (filters?.to_date) {
    query = query.lte("created_at", filters.to_date);
  }

  if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  if (filters?.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to fetch orders: ${error.message}`);
  }

  return { data, count: count || 0 };
}

/**
 * Obtener orden con detalles completos
 */
export async function getOrderDetail(orderId: number) {
  const admin = supabaseAdmin();

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select(
      `
      id,
      order_code,
      user_id,
      status,
      total,
      subtotal,
      discount_applied,
      payment_method,
      mp_payment_id,
      whatsapp_confirmed,
      shipping_address,
      created_at,
      updated_at,
      users (
        id,
        email,
        full_name,
        phone
      )
    `
    )
    .eq("id", orderId)
    .single();

  if (orderError) {
    throw new Error(`Failed to fetch order: ${orderError.message}`);
  }

  // Obtener items de la orden
  const { data: items, error: itemsError } = await admin
    .from("order_items")
    .select(
      `
      id,
      quantity,
      unit_price,
      total,
      product_variants (
        id,
        sku,
        name,
        price,
        attributes,
        products (
          id,
          name,
          slug,
          image_url
        )
      )
    `
    )
    .eq("order_id", orderId);

  if (itemsError) {
    throw new Error(`Failed to fetch order items: ${itemsError.message}`);
  }

  // Obtener historial de status
  const { data: history, error: historyError } = await admin
    .from("order_status_history")
    .select(
      `
      id,
      old_status,
      new_status,
      changed_at,
      reason,
      users (
        id,
        full_name,
        email
      )
    `
    )
    .eq("order_id", orderId)
    .order("changed_at", { ascending: false });

  if (historyError) {
    throw new Error(`Failed to fetch order history: ${historyError.message}`);
  }

  return { order, items, history };
}

/**
 * Actualizar status de orden y registrar en historial
 */
export async function updateOrderStatus(
  orderId: number,
  newStatus: string,
  changedByUserId: string,
  reason?: string
) {
  const admin = supabaseAdmin();

  // Obtener status actual
  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single();

  if (orderError || !order) {
    throw new Error("Order not found");
  }

  const oldStatus = order.status;

  // Actualizar status
  const { error: updateError } = await admin
    .from("orders")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (updateError) {
    throw new Error(`Failed to update order: ${updateError.message}`);
  }

  // Registrar en historial
  const { error: historyError } = await admin
    .from("order_status_history")
    .insert({
      order_id: orderId,
      old_status: oldStatus,
      new_status: newStatus,
      changed_by: changedByUserId,
      reason: reason || null,
      changed_at: new Date().toISOString(),
    });

  if (historyError) {
    throw new Error(`Failed to record status change: ${historyError.message}`);
  }

  return { oldStatus, newStatus };
}

/**
 * Obtener estadísticas del dashboard
 */
export async function getAdminStatistics() {
  const admin = supabaseAdmin();

  // Órdenes pagadas (último 30 días)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: paidOrders, error: paidError } = await admin
    .from("orders")
    .select("total", { count: "exact" })
    .eq("status", "paid")
    .gte("created_at", thirtyDaysAgo.toISOString());

  const totalRevenue = (paidOrders || []).reduce(
    (sum, order: any) => sum + order.total,
    0
  );

  // Órdenes pendientes
  const { count: pendingCount, error: pendingError } = await admin
    .from("orders")
    .select("id", { count: "exact" })
    .eq("status", "pending_payment");

  // Órdenes confirmadas
  const { count: confirmedCount, error: confirmedError } = await admin
    .from("orders")
    .select("id", { count: "exact" })
    .eq("status", "confirmed");

  // Total de órdenes
  const { count: totalOrdersCount, error: totalError } = await admin
    .from("orders")
    .select("id", { count: "exact" });

  return {
    totalRevenue: totalRevenue || 0,
    totalOrders: totalOrdersCount || 0,
    pendingOrders: pendingCount || 0,
    confirmedOrders: confirmedCount || 0,
  };
}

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

/**
 * Banners promocionales (landing)
 */
export async function getBanners() {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch banners: ${error.message}`);
  }

  return data;
}

export async function createBanner(input: BannerInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .insert({ ...input, link_url: input.link_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create banner: ${error.message}`);
  }

  return data;
}

export async function updateBanner(id: number, input: Partial<BannerInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("banners")
    .update({
      ...input,
      link_url: input.link_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update banner: ${error.message}`);
  }

  return data;
}

export async function deleteBanner(id: number) {
  const admin = supabaseAdmin();
  const { error } = await admin.from("banners").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete banner: ${error.message}`);
  }
}

/**
 * Productos y variantes ("raciones")
 */
export async function getAdminProducts() {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .select("*, brand:brands(*), category:categories(*), variants:product_variants(*)")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch products: ${error.message}`);
  }

  return data;
}

export async function getAdminProduct(id: number) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .select("*, brand:brands(*), category:categories(*), variants:product_variants(*)")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(`Failed to fetch product: ${error.message}`);
  }

  return data;
}

export async function createProduct(input: ProductInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .insert({ ...input, image_url: input.image_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create product: ${error.message}`);
  }

  return data;
}

export async function updateProduct(id: number, input: Partial<ProductInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("products")
    .update({
      ...input,
      image_url: input.image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update product: ${error.message}`);
  }

  return data;
}

/**
 * Elimina un producto y sus variantes, siempre que no tengan pedidos
 * asociados (en ese caso hay que desactivarlo en lugar de borrarlo).
 */
export async function deleteProduct(id: number) {
  const admin = supabaseAdmin();

  const { data: variants } = await admin
    .from("product_variants")
    .select("id")
    .eq("product_id", id);

  const variantIds = (variants || []).map((v) => v.id);

  if (variantIds.length > 0) {
    const { count } = await admin
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .in("variant_id", variantIds);

    if (count && count > 0) {
      throw new Error(
        "No se puede eliminar: tiene pedidos asociados. Desactivalo en su lugar."
      );
    }

    await admin.from("product_variants").delete().eq("product_id", id);
  }

  const { error } = await admin.from("products").delete().eq("id", id);

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}

export async function createVariant(productId: number, input: VariantInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("product_variants")
    .insert({ ...input, product_id: productId, image_url: input.image_url || null })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create variant: ${error.message}`);
  }

  return data;
}

export async function updateVariant(variantId: number, input: Partial<VariantInput>) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("product_variants")
    .update({
      ...input,
      image_url: input.image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", variantId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update variant: ${error.message}`);
  }

  return data;
}

export async function deleteVariant(variantId: number) {
  const admin = supabaseAdmin();

  const { count } = await admin
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("variant_id", variantId);

  if (count && count > 0) {
    throw new Error(
      "No se puede eliminar: tiene pedidos asociados. Dejala sin stock en su lugar."
    );
  }

  const { error } = await admin.from("product_variants").delete().eq("id", variantId);

  if (error) {
    throw new Error(`Failed to delete variant: ${error.message}`);
  }
}

/**
 * Enviar webhook a n8n (con retries)
 */
export async function sendN8nWebhook(
  event: string,
  data: Record<string, any>,
  maxRetries = 3
) {
  // Obtener URL del webhook desde settings
  const settings = await getSettings();
  const webhookUrl = settings.n8n_webhook_url as string;

  if (!webhookUrl) {
    console.warn("n8n webhook URL not configured");
    return { success: false, error: "Webhook URL not configured" };
  }

  const payload = {
    event,
    timestamp: new Date().toISOString(),
    ...data,
  };

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Backoff exponencial
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  console.error(`Failed to send webhook after ${maxRetries} retries:`, lastError);
  return { success: false, error: lastError?.message || "Unknown error" };
}

/**
 * Categorías y marcas — creación rápida desde el editor de productos
 * (evita salir del flujo de admin/products/[id] para dar de alta una nueva).
 */
export async function createCategory(input: CategoryInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("categories")
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create category: ${error.message}`);
  }

  return data;
}

export async function createBrand(input: BrandInput) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("brands")
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create brand: ${error.message}`);
  }

  return data;
}

/**
 * TypeScript types for JMRaciones e-commerce platform
 * Core domain models
 */

// ============================================================================
// USERS
// ============================================================================
export interface User {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  role?: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// PRODUCTS & TAXONOMY
// ============================================================================
export interface Category {
  id: number;
  slug: string;
  name: string;
  description?: string;
  image_url?: string;
  created_at: string;
}

export interface Brand {
  id: number;
  slug: string;
  name: string;
  logo_url?: string;
  created_at: string;
}

export interface Attribute {
  id: number;
  key: string; // "especie", "etapa-de-vida", "peso", "talla"
  label: string;
  type: "select" | "text";
  created_at: string;
}

export interface AttributeValue {
  id: number;
  attribute_id: number;
  value: string;
  slug: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  description?: string;
  category_id: number;
  brand_id?: number;
  base_price: number;
  discount_percent?: number | null; // descuento de venta (%), aplica a todas las variantes
  image_url?: string;
  media_type?: "image" | "video";
  sku?: string;
  is_active: boolean;
  is_featured?: boolean;
  sort_order?: number;
  tags?: string[];
  created_at: string;
  updated_at: string;

  // Relations (denormalized in queries)
  category?: Category;
  brand?: Brand;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  name: string; // e.g., "Perro Adulto - 15kg"
  price: number;
  cost_price?: number | null; // precio de compra, para calcular margen de ganancia
  stock: number;
  weight_kg?: number | null;
  image_url?: string | null;
  media_type?: "image" | "video";
  attributes: Record<string, string>; // { especie: "perro", etapa: "adulto", peso: "15kg" }
  created_at: string;
  updated_at: string;
}

// ============================================================================
// CART
// ============================================================================
export interface CartItem {
  variant_id: number;
  quantity: number;
  price: number;
}

export interface Cart {
  id: string;
  user_id?: string;
  session_id?: string;
  items: CartItem[];
  created_at: string;
  updated_at: string;
}

// ============================================================================
// ORDERS
// ============================================================================
export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "mercadopago" | "whatsapp";

export interface Order {
  id: number;
  order_code: string; // ORD-001234
  user_id?: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  discount_applied: number;
  payment_method?: PaymentMethod;
  mp_payment_id?: string; // MercadoPago payment ID
  whatsapp_confirmed: boolean;
  shipping_address?: string;
  created_at: string;
  updated_at: string;

  // Relations
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  variant_id: number;
  quantity: number;
  unit_price: number;
  total: number;

  // Denormalized variant info for display
  variant?: ProductVariant & { product?: Product };
}

// ============================================================================
// DISCOUNTS
// ============================================================================
export type DiscountType = "welcome" | "seasonal" | "code";

export interface Discount {
  id: number;
  code: string; // WELCOME10
  type: DiscountType;
  percentage?: number;
  fixed_amount?: number;
  max_uses: number;
  used_count: number;
  is_active: boolean;
  created_at: string;
  valid_from?: string;
  valid_until?: string;
}

// ============================================================================
// SETTINGS
// ============================================================================
export interface Settings {
  id: number;
  key: string;
  value: string;
  updated_at: string;
}

// Common settings keys:
// - "welcome_discount_enabled" → "true" | "false"
// - "welcome_discount_percent" → "10"
// - "admin_whatsapp" → "+598xxxxxxxxx"
// - "shipping_enabled" → "true"
// - "free_shipping_threshold" → "5000"

// ============================================================================
// API RESPONSES
// ============================================================================
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  code?: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============================================================================
// CHECKOUT
// ============================================================================
export interface CheckoutRequest {
  items: CartItem[];
  payment_method: PaymentMethod;
  shipping_address?: string;
  discount_code?: string;
}

export interface CheckoutResponse {
  order_id: number;
  order_code: string;
  total: number;
  payment_method: PaymentMethod;
  // MercadoPago specific
  mercadopago_preference_id?: string;
  // WhatsApp specific
  whatsapp_link?: string;
}

// ============================================================================
// FILTERS
// ============================================================================
export interface ProductFilters {
  category_id?: number;
  brand_id?: number;
  attributes?: Record<string, string>;
  min_price?: number;
  max_price?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

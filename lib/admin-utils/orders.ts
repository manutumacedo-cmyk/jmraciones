/**
 * Órdenes — listado, detalle, cambio de status y estadísticas de dashboard
 */

import { supabaseAdmin } from "../supabase";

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

  const { data: paidOrders } = await admin
    .from("orders")
    .select("total", { count: "exact" })
    .eq("status", "paid")
    .gte("created_at", thirtyDaysAgo.toISOString());

  const totalRevenue = (paidOrders || []).reduce(
    (sum, order: any) => sum + order.total,
    0
  );

  // Órdenes pendientes
  const { count: pendingCount } = await admin
    .from("orders")
    .select("id", { count: "exact" })
    .eq("status", "pending_payment");

  // Órdenes confirmadas
  const { count: confirmedCount } = await admin
    .from("orders")
    .select("id", { count: "exact" })
    .eq("status", "confirmed");

  // Total de órdenes
  const { count: totalOrdersCount } = await admin
    .from("orders")
    .select("id", { count: "exact" });

  return {
    totalRevenue: totalRevenue || 0,
    totalOrders: totalOrdersCount || 0,
    pendingOrders: pendingCount || 0,
    confirmedOrders: confirmedCount || 0,
  };
}

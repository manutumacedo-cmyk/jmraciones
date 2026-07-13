/**
 * PATCH /api/admin/orders/[id]/status — Cambiar status de una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import {
  getAdminUser,
  updateOrderStatus,
  updateOrderStatusSchema,
  sendN8nWebhook,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Obtener usuario actual
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const admin = supabaseAdmin();

    const {
      data: { user },
      error: authError,
    } = await admin.auth.admin.getUserById(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    // Verificar que sea admin
    const adminUser = await getAdminUser(user.id);

    const orderId = Number(id);
    if (isNaN(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400 }
      );
    }

    // Validar input
    const body = await request.json();
    const validated = updateOrderStatusSchema.parse({
      order_id: orderId,
      new_status: body.new_status,
      reason: body.reason,
    });

    // Actualizar status
    const result = await updateOrderStatus(
      validated.order_id,
      validated.new_status,
      adminUser.id,
      validated.reason
    );

    // Obtener detalle de la orden para el webhook
    const { data: orderData, error: orderError } = await admin
      .from("orders")
      .select("*, users(email)")
      .eq("id", orderId)
      .single();

    if (!orderError && orderData) {
      // Enviar webhook a n8n
      await sendN8nWebhook("order_status_changed", {
        order_id: orderId,
        order_code: orderData.order_code,
        status: validated.new_status,
        customer_email: orderData.users?.email,
        total: orderData.total,
        reason: validated.reason,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Order status updated from ${result.oldStatus} to ${result.newStatus}`,
      order_id: orderId,
      old_status: result.oldStatus,
      new_status: result.newStatus,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH /api/admin/orders/[id]/status:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

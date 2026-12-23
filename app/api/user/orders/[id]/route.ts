/**
 * GET /api/user/orders/[id] — Detalle de una orden del usuario autenticado
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestSupabase } from "@/lib/supabase-server";
import { PUBLIC_VARIANT_COLUMNS } from "@/lib/public-columns";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = getRequestSupabase(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Tu sesión venció. Ingresá de nuevo." }, { status: 401 });
    }

    const { id } = await params;
    const orderId = Number(id);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    // .eq("user_id", user.id) — un usuario solo puede ver sus propias órdenes.
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select(
        `
        *,
        variant:product_variants(${PUBLIC_VARIANT_COLUMNS}, product:products(id, name, slug, image_url))
      `
      )
      .eq("order_id", orderId);

    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 400 });
    }

    const { data: history } = await supabase
      .from("order_status_history")
      .select("id, old_status, new_status, changed_at, reason")
      .eq("order_id", orderId)
      .order("changed_at", { ascending: false });

    return NextResponse.json({
      success: true,
      data: { ...order, items: items || [], history: history || [] },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

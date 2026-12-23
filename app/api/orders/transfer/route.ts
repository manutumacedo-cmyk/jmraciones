/**
 * POST /api/orders/transfer — Crear orden con pago por transferencia
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getRequestSupabase } from "@/lib/supabase-server";
import { getSettings } from "@/lib/admin-utils";
import { generateOrderCode } from "@/lib/utils";
import { OrderError, parseOrderItems, priceOrderItems } from "@/lib/order-items";

interface OrderRequest {
  items: unknown;
  address_id: number;
  discount_code?: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getRequestSupabase(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Tu sesión venció. Ingresá de nuevo." },
        { status: 401 }
      );
    }

    const body: OrderRequest = await request.json();

    const requestedItems = parseOrderItems(body.items);

    // Validar dirección
    const { data: address, error: addressError } = await supabase
      .from("user_addresses")
      .select("*")
      .eq("id", body.address_id)
      .eq("user_id", user.id)
      .single();

    if (addressError || !address) {
      return NextResponse.json(
        { error: "Elegí una dirección de envío." },
        { status: 400 }
      );
    }

    const admin = supabaseAdmin();
    const { items: pricedItems, subtotal } = await priceOrderItems(admin, requestedItems);

    const settings = await getSettings();

    if (!settings.bank_account) {
      throw new OrderError("Por ahora coordinamos el pago por WhatsApp. Elegí esa opción.");
    }

    // Descuento de bienvenida: solo en la primera orden del cliente
    let discountAmount = 0;
    if (settings.welcome_discount_enabled) {
      const { count: previousOrders } = await admin
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (!previousOrders) {
        const percent = Number(settings.welcome_discount_percent) || 0;
        discountAmount = Math.round((subtotal * percent) / 100);
      }
    }

    const total = subtotal - discountAmount;
    const orderCode = generateOrderCode();

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        order_code: orderCode,
        user_id: user.id,
        status: "pending_payment",
        subtotal,
        discount_applied: discountAmount,
        total,
        payment_method: "transfer",
        shipping_address: `${address.address}, ${address.city} ${address.postal_code}`,
      })
      .select()
      .single();

    if (orderError) {
      return NextResponse.json(
        { error: orderError.message },
        { status: 400 }
      );
    }

    const itemsWithOrderId = pricedItems.map(({ label: _label, ...item }) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await admin
      .from("order_items")
      .insert(itemsWithOrderId);

    if (itemsError) {
      await admin.from("orders").delete().eq("id", order.id);
      return NextResponse.json(
        { error: itemsError.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          order_id: order.id,
          order_code: order.order_code,
          total: order.total,
          payment_method: "transfer",
          message: "Realizá la transferencia con los siguientes datos y coordiná la entrega por WhatsApp",
          bank_details: {
            bank_name: settings.bank_name || null,
            bank_account: settings.bank_account || null,
            bank_account_holder: settings.bank_account_holder || null,
            bank_account_ci: settings.bank_account_ci || null,
          },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

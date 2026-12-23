/**
 * POST /api/orders/whatsapp — Crear orden y enviar a WhatsApp
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getRequestSupabase } from "@/lib/supabase-server";
import { getSettings } from "@/lib/admin-utils";
import { generateOrderCode } from "@/lib/utils";
import { OrderError, parseOrderItems, priceOrderItems } from "@/lib/order-items";
import { formatCurrency, resolveWhatsapp } from "@/lib/utils";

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
        payment_method: "whatsapp",
        shipping_address: `${address.address}, ${address.city} ${address.postal_code}`,
        whatsapp_confirmed: false,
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

    const { data: userRow } = await admin
      .from("users")
      .select("full_name")
      .eq("id", user.id)
      .single();
    const customerName = userRow?.full_name || user.email || "Cliente";

    const addressLines = [
      [address.label, address.address].filter(Boolean).join(" - "),
      `${address.city} ${address.postal_code}`,
    ];
    if (address.phone) addressLines.push(`Tel: ${address.phone}`);

    const totalsLines = [`Subtotal: ${formatCurrency(subtotal)}`];
    if (discountAmount > 0) {
      totalsLines.push(`Descuento: -${formatCurrency(discountAmount)}`);
    }
    totalsLines.push(`Total: ${formatCurrency(total)}`);

    const messageSections = [
      `Hola! Soy ${customerName} y quiero confirmar mi pedido ${orderCode}.`,
      ["Productos:", ...pricedItems.map((item) => `${item.quantity}x ${item.label} — ${formatCurrency(item.total)}`)].join("\n"),
      totalsLines.join("\n"),
      ["Dirección de envío:", ...addressLines].join("\n"),
      "Método de pago: [completar: transferencia bancaria / efectivo]",
    ];

    const adminPhone = resolveWhatsapp(settings.admin_whatsapp);
    const message = encodeURIComponent(messageSections.join("\n\n"));
    const whatsappLink = `https://wa.me/${adminPhone}?text=${message}`;

    return NextResponse.json(
      {
        success: true,
        data: {
          order_id: order.id,
          order_code: order.order_code,
          total: order.total,
          payment_method: "whatsapp",
          whatsapp_link: whatsappLink,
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

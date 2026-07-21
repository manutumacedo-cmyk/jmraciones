/**
 * POST /api/orders/whatsapp — Crear orden y enviar a WhatsApp
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getRequestSupabase } from "@/lib/supabase-server";
import { getSettings } from "@/lib/admin-utils";
import { generateOrderCode } from "@/lib/utils";
import { getDiscountedPrice } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import type { CartItem } from "@/lib/types";

interface OrderRequest {
  items: CartItem[];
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
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body: OrderRequest = await request.json();

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Empty cart" },
        { status: 400 }
      );
    }

    // Validar dirección
    const { data: address, error: addressError } = await supabase
      .from("user_addresses")
      .select("*")
      .eq("id", body.address_id)
      .eq("user_id", user.id)
      .single();

    if (addressError || !address) {
      return NextResponse.json(
        { error: "Invalid address" },
        { status: 400 }
      );
    }

    const admin = supabaseAdmin();
    let subtotal = 0;
    const orderItems = [];
    const messageLines: string[] = [];

    for (const item of body.items) {
      const { data: variant, error: variantError } = await supabase
        .from("product_variants")
        .select("name, price, product_id, stock, products(name, discount_percent)")
        .eq("id", item.variant_id)
        .single();

      if (variantError || !variant) {
        return NextResponse.json(
          { error: "Invalid product variant" },
          { status: 400 }
        );
      }

      if ((variant.stock ?? 0) < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para la ración ${item.variant_id}` },
          { status: 400 }
        );
      }

      const productInfo = (variant as any).products;
      const unitPrice = getDiscountedPrice(variant.price, productInfo?.discount_percent);
      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: unitPrice,
        total: itemTotal,
      });

      const productLabel = [productInfo?.name, variant.name]
        .filter(Boolean)
        .join(" - ");
      messageLines.push(
        `${item.quantity}x ${productLabel} — ${formatCurrency(itemTotal)}`
      );
    }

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

    const itemsWithOrderId = orderItems.map((item) => ({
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
      ["Productos:", ...messageLines].join("\n"),
      totalsLines.join("\n"),
      ["Dirección de envío:", ...addressLines].join("\n"),
      "Método de pago: [completar: transferencia bancaria / efectivo]",
    ];

    const adminPhone = String(settings.admin_whatsapp || process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "").replace(/\D/g, "");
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
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

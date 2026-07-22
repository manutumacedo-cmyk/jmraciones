/**
 * POST /api/orders/transfer — Crear orden con pago por transferencia
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getRequestSupabase } from "@/lib/supabase-server";
import { getSettings } from "@/lib/admin-utils";
import { generateOrderCode } from "@/lib/utils";
import { getDiscountedPrice } from "@/lib/pricing";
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

    for (const item of body.items) {
      const { data: variant, error: variantError } = await supabase
        .from("product_variants")
        .select("price, product_id, stock, products(discount_percent)")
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

      const unitPrice = getDiscountedPrice(variant.price, (variant as any).products?.discount_percent);
      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: unitPrice,
        total: itemTotal,
      });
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
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

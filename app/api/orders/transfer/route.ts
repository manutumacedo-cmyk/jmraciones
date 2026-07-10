/**
 * POST /api/orders/transfer — Crear orden con pago por transferencia
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase, supabaseAdmin } from "@/lib/supabase";
import type { CartItem } from "@/lib/types";

interface OrderRequest {
  items: CartItem[];
  address_id: number;
  discount_code?: string;
}

export async function POST(request: NextRequest) {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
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
      .eq("user_id", session.user.id)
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
        .select("price, product_id")
        .eq("id", item.variant_id)
        .single();

      if (variantError || !variant) {
        return NextResponse.json(
          { error: "Invalid product variant" },
          { status: 400 }
        );
      }

      const itemTotal = variant.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: variant.price,
        total: itemTotal,
      });
    }

    const discountAmount = 0;
    const total = subtotal - discountAmount;
    const orderCode = `ORD-${Date.now()}`;

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        order_code: orderCode,
        user_id: session.user.id,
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
          message: "Revisa tu email para los datos de transferencia",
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

/**
 * POST /api/orders/whatsapp — Crear orden desde WhatsApp
 * Llamado por n8n webhook cuando cliente envía mensaje
 * Status inicial: "pending_payment" (esperando confirmación manual del admin)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { seedProductVariants } from "@/lib/seed-products";

const createOrderSchema = z.object({
  items: z.array(
    z.object({
      variant_id: z.number().int().positive(),
      quantity: z.number().int().positive(),
    })
  ),
  payment_method: z.enum(["cash", "transfer"]),
  address: z.string().min(5),
  phone: z.string().optional(),
  customer_name: z.string().optional(),
});

// Generar orden code: ORD-001234
function generateOrderCode() {
  const randomNum = Math.floor(Math.random() * 100000);
  return `ORD-${randomNum.toString().padStart(6, "0")}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, payment_method, address, phone, customer_name } =
      createOrderSchema.parse(body);

    // Validar items
    const validatedItems = items.map((item) => {
      const variant = seedProductVariants.find((v) => v.id === item.variant_id);

      if (!variant) {
        throw new Error(`Variant ${item.variant_id} not found`);
      }

      if (variant.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for variant ${item.variant_id}. Available: ${variant.stock}`
        );
      }

      return {
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: variant.price,
        total: variant.price * item.quantity,
      };
    });

    // Calcular totales
    const subtotal = validatedItems.reduce((sum, item) => sum + item.total, 0);
    let total = subtotal;
    let discount_applied = 0;

    // Descuento por cantidad: 3+ unidades = 10%
    const qty_discount_applies = validatedItems.some((i) => i.quantity >= 3);
    if (qty_discount_applies) {
      const quantityDiscountAmount = Math.round((total * 10) / 100);
      discount_applied += quantityDiscountAmount;
      total -= quantityDiscountAmount;
    }

    const orderCode = generateOrderCode();

    // En producción: guardar a Supabase
    // const { data: order, error } = await supabase
    //   .from("orders")
    //   .insert({
    //     order_code: orderCode,
    //     status: "pending_payment",
    //     total,
    //     subtotal,
    //     discount_applied,
    //     payment_method,
    //     shipping_address: address,
    //     whatsapp_confirmed: false,
    //   })
    //   .select()
    //   .single();

    // Simular respuesta de orden creada
    const createdOrder = {
      id: Math.floor(Math.random() * 1000000),
      order_code: orderCode,
      status: "pending_payment",
      total,
      subtotal,
      discount_applied,
      payment_method,
      shipping_address: address,
      whatsapp_confirmed: false,
      items: validatedItems,
      customer_name,
      customer_phone: phone,
      created_at: new Date().toISOString(),
    };

    console.log("Order created from WhatsApp:", createdOrder);

    return NextResponse.json({
      success: true,
      data: createdOrder,
      message: `Orden ${orderCode} creada. Espera confirmación por WhatsApp.`,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid order data",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    const message = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 400 }
    );
  }
}

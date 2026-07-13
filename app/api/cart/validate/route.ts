/**
 * POST /api/cart/validate — Validar carrito y calcular descuentos
 * Descuentos por cantidad: 3+ unidades → -10%
 * Descuento de bienvenida: código WELCOME10 → -10%
 * Free shipping: total > 3000 → gratis
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";

const validateCartSchema = z.object({
  items: z.array(
    z.object({
      variant_id: z.number().int().positive(),
      quantity: z.number().int().positive(),
    })
  ),
  discount_code: z.string().optional(),
});

interface ValidatedItem {
  variant_id: number;
  quantity: number;
  price: number;
  subtotal: number;
  discount_percent: number;
  discount_amount: number;
  total: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, discount_code } = validateCartSchema.parse(body);

    const { data: variants, error } = await supabase
      .from("product_variants")
      .select("id, price, stock")
      .in(
        "id",
        items.map((item) => item.variant_id)
      );

    if (error) {
      throw new Error(`Failed to fetch variants: ${error.message}`);
    }

    // Validar items y calcular descuentos
    const validatedItems: ValidatedItem[] = items.map((item) => {
      const variant = (variants || []).find((v) => v.id === item.variant_id);

      if (!variant) {
        throw new Error(`Variant ${item.variant_id} not found`);
      }

      const stock = variant.stock ?? 0;
      if (stock < item.quantity) {
        throw new Error(
          `Insufficient stock for variant ${item.variant_id}. Available: ${stock}`
        );
      }

      const subtotal = variant.price * item.quantity;
      let discount_percent = 0;

      // Descuento por cantidad: 3+ unidades = 10%
      if (item.quantity >= 3) {
        discount_percent = 10;
      }

      const discount_amount = (subtotal * discount_percent) / 100;
      const total = subtotal - discount_amount;

      return {
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: variant.price,
        subtotal,
        discount_percent,
        discount_amount,
        total,
      };
    });

    // Calcular totales
    const cartSubtotal = validatedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const cartDiscount = validatedItems.reduce((sum, item) => sum + item.discount_amount, 0);
    let cartTotal = cartSubtotal - cartDiscount;

    // Aplicar código de descuento
    let codeDiscount = 0;
    let welcomeCodeValid = false;

    if (discount_code === "WELCOME10") {
      welcomeCodeValid = true;
      codeDiscount = Math.round((cartTotal * 10) / 100);
      cartTotal -= codeDiscount;
    }

    // Verificar free shipping (threshold: 3000)
    const freeShipping = cartTotal >= 3000;

    return NextResponse.json({
      success: true,
      data: {
        items: validatedItems,
        subtotal: cartSubtotal,
        quantity_discount: cartDiscount,
        code_discount: codeDiscount,
        welcome_code_valid: welcomeCodeValid,
        total: cartTotal,
        free_shipping: freeShipping,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid cart data",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    const message = error instanceof Error ? error.message : "Cart validation failed";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 400 }
    );
  }
}

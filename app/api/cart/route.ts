/**
 * GET /api/cart — Obtener carrito actual (client-side managed)
 * POST /api/cart — Crear/actualizar carrito
 *
 * El carrito es principalmente client-side (Zustand + localStorage)
 * pero esta ruta puede usarse para validar items antes de checkout
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { getDiscountedPrice } from "@/lib/pricing";

const validateCartItemSchema = z.object({
  variant_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

const validateCartSchema = z.object({
  items: z.array(validateCartItemSchema),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items } = validateCartSchema.parse(body);

    const { data: variants, error } = await supabase
      .from("product_variants")
      .select("id, price, stock, products(discount_percent)")
      .in(
        "id",
        items.map((item) => item.variant_id)
      );

    if (error) {
      throw new Error(`Failed to fetch variants: ${error.message}`);
    }

    // Validar que los items existen y tienen stock disponible
    const validatedItems = items.map((item) => {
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

      const price = getDiscountedPrice(variant.price, (variant as any).products?.discount_percent);

      return {
        variant_id: item.variant_id,
        quantity: item.quantity,
        price,
        available_stock: stock,
      };
    });

    const total = validatedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return NextResponse.json({
      success: true,
      data: {
        items: validatedItems,
        total,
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

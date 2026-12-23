/**
 * GET /api/user/orders — Listar órdenes del usuario
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestSupabase } from "@/lib/supabase-server";
import { PUBLIC_VARIANT_COLUMNS } from "@/lib/public-columns";

export async function GET(request: NextRequest) {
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

    // Obtener órdenes del usuario con sus items
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (ordersError) {
      return NextResponse.json(
        { error: ordersError.message },
        { status: 400 }
      );
    }

    // Obtener items de cada orden
    const ordersWithItems = await Promise.all(
      (orders || []).map(async (order) => {
        const { data: items } = await supabase
          .from("order_items")
          .select(
            `
            *,
            variant:product_variants(${PUBLIC_VARIANT_COLUMNS}, product:products(id, name, slug, image_url))
          `
          )
          .eq("order_id", order.id);

        return {
          ...order,
          items: items || [],
        };
      })
    );

    return NextResponse.json({ success: true, data: ordersWithItems });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

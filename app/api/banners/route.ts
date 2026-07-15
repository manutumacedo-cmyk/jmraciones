/**
 * GET /api/banners — Banners activos para la landing, filtrables por ubicación
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const placement = request.nextUrl.searchParams.get("placement");

    let query = supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (placement) {
      query = query.eq("placement", placement);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ success: true, data: data || [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/banners:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

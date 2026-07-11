/**
 * GET /api/admin/orders — Listar órdenes con filtros
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getAdminUser, getOrders } from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    // Obtener usuario actual
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const admin = supabaseAdmin();

    const {
      data: { user },
      error: authError,
    } = await admin.auth.admin.getUserById(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    // Verificar que sea admin
    await getAdminUser(user.id);

    // Obtener parámetros de query
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") || undefined;
    const from_date = searchParams.get("from_date") || undefined;
    const to_date = searchParams.get("to_date") || undefined;
    const limit = Number(searchParams.get("limit")) || 20;
    const offset = Number(searchParams.get("offset")) || 0;

    // Obtener órdenes
    const result = await getOrders({
      status,
      from_date,
      to_date,
      limit,
      offset,
    });

    return NextResponse.json({
      success: true,
      data: result.data,
      count: result.count,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/orders:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

/**
 * GET /api/admin/orders — Listar órdenes con filtros
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getOrders } from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    // Verificar que sea admin
    await requireAdmin(request);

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

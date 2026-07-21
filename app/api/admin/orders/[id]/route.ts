/**
 * GET /api/admin/orders/[id] — Obtener detalle de una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getOrderDetail } from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Verificar que sea admin
    await requireAdmin(request);

    const orderId = Number(id);
    if (isNaN(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400 }
      );
    }

    const result = await getOrderDetail(orderId);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/orders/[id]:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

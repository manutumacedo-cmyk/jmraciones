/**
 * GET /api/admin/orders/[id] — Obtener detalle de una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getAdminUser, getOrderDetail } from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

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

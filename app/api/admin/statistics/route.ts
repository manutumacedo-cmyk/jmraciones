/**
 * GET /api/admin/statistics — Obtener estadísticas para dashboard
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminStatistics } from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    // Verificar que sea admin
    await requireAdmin(request);

    // Obtener estadísticas
    const stats = await getAdminStatistics();

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/statistics:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

/**
 * GET /api/settings — Configuración pública de JMRaciones
 * (WhatsApp, datos bancarios, descuentos, envío, marca)
 */

import { NextResponse } from "next/server";
import { getPublicSettings } from "@/lib/admin-utils";

export async function GET() {
  try {
    const data = await getPublicSettings();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch settings";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

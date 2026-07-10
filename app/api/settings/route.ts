/**
 * GET /api/settings — Obtener configuración global de JMRaciones
 * Incluye: descuentos, WhatsApp, datos bancarios, envío
 */

import { NextResponse } from "next/server";

// Seed data de settings (en producción, vinculadas a Supabase)
const DEFAULT_SETTINGS = {
  welcome_discount_enabled: "true",
  welcome_discount_percent: "10",
  admin_whatsapp: "+598xxxxxxxxx",
  shipping_enabled: "true",
  free_shipping_threshold: "3000",
  // Datos bancarios
  banco: "Itau",
  numero_cuenta: "123456789",
  titular: "Juan Martinez",
  ci_titular: "12.345.678-9",
};

export async function GET() {
  try {
    // En producción: obtener de Supabase
    // const { data, error } = await supabase.from("settings").select("*");
    // if (error) throw error;
    // return NextResponse.json({ success: true, data: Object.fromEntries(data.map(s => [s.key, s.value])) });

    // Por ahora: retornar datos por defecto
    return NextResponse.json({
      success: true,
      data: DEFAULT_SETTINGS,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch settings";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}

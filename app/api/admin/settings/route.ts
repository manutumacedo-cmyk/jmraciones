/**
 * GET/PATCH /api/admin/settings — Obtener y actualizar configuración
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import {
  getAdminUser,
  getSettings,
  updateSettings,
  settingsUpdateSchema,
} from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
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

    // Obtener settings
    const settings = await getSettings();

    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/settings:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Verificar autenticación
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

    // Validar body
    const body = await request.json();
    const validation = settingsUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    // Actualizar settings
    const result = await updateSettings(validation.data);

    return NextResponse.json({
      success: true,
      message: "Settings updated",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH /api/admin/settings:", message);
    return NextResponse.json(
      { error: message },
      { status: error instanceof Error && message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

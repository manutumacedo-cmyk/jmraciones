/**
 * GET /api/user/addresses — Listar direcciones del usuario
 * POST /api/user/addresses — Crear nueva dirección
 */

import { NextRequest, NextResponse } from "next/server";
import { getRequestSupabase } from "@/lib/supabase-server";
import { addressSchema } from "@/lib/auth-utils";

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

    const { data, error } = await supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    // Validar con Zod
    const validated = addressSchema.parse(body);

    // Si es predeterminada, desmarcar otras
    if (validated.is_default) {
      await supabase
        .from("user_addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    // Crear dirección
    const { data, error } = await supabase
      .from("user_addresses")
      .insert({
        user_id: user.id,
        label: validated.label,
        address: validated.address,
        city: validated.city,
        postal_code: validated.postal_code,
        phone: validated.phone,
        is_default: validated.is_default,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && "errors" in err) {
      // Errores de Zod
      return NextResponse.json(
        { error: (err as any).errors?.[0]?.message ?? "Revisá los datos de la dirección" },
        { status: 400 }
      );
    }

    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

/** GET/PATCH /api/admin/social — Estado de la conexión y agenda de publicaciones. */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-utils";
import { metaApp } from "@/lib/social/connection";
import { supabaseAdmin } from "@/lib/supabase";

const patchSchema = z.object({ id: z.number().int().positive(), action: z.enum(["pause", "resume"]) });

async function guard(request: NextRequest) {
  try {
    await requireAdmin(request);
    return null;
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
}

export async function GET(request: NextRequest) {
  const denied = await guard(request);
  if (denied) return denied;
  const db = supabaseAdmin();
  // Nunca se manda el token ni la contraseña del reloj al navegador.
  const [connection, posts] = await Promise.all([
    db
      .from("social_connection")
      .select("page_name, ig_username, connected_at, data_access_expires_at, needs_reconnect")
      .eq("id", 1)
      .single(),
    db
      .from("social_posts")
      .select("id, network, kind, caption, media, scheduled_at, status, permalink, error")
      .order("scheduled_at", { ascending: false })
      .limit(100),
  ]);
  if (connection.error || posts.error) {
    return NextResponse.json({ error: "No se pudo leer la agenda" }, { status: 500 });
  }
  return NextResponse.json({
    success: true,
    data: { hasKeys: metaApp() !== null, connection: connection.data, posts: posts.data },
  });
}

export async function PATCH(request: NextRequest) {
  const denied = await guard(request);
  if (denied) return denied;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  const { id, action } = parsed.data;
  const [from, to] = action === "pause" ? ["scheduled", "draft"] : ["draft", "scheduled"];
  let query = supabaseAdmin()
    .from("social_posts")
    .update({ status: to, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", from);
  // Reactivar algo con la hora pasada lo publicaría en el momento.
  if (action === "resume") query = query.gt("scheduled_at", new Date().toISOString());
  const { data, error } = await query.select("id");
  if (error) return NextResponse.json({ error: "No se pudo guardar" }, { status: 500 });
  if (!data?.length) {
    return NextResponse.json({ error: "Ya no se puede cambiar: salió o se le pasó la hora." }, { status: 409 });
  }
  return NextResponse.json({ success: true });
}

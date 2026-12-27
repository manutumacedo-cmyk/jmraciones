/**
 * GET /api/social/callback — Vuelta de Facebook después de dar el permiso.
 * Exige las dos cosas: que el pedido haya salido de este navegador (state) y
 * que haya una sesión de admin.
 */

import { NextRequest, NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-utils";
import { STATE_COOKIE, connectWithCode } from "@/lib/social/connection";
import { sameSecret } from "@/lib/social/crypto";
import { getRequestSupabase } from "@/lib/supabase-server";
import { SITE_URL } from "@/lib/site-url";

export async function GET(request: NextRequest) {
  const finish = (result: string) => {
    const response = NextResponse.redirect(`${SITE_URL}/admin/redes?resultado=${result}`);
    response.cookies.delete({ name: STATE_COOKIE, path: "/api/social/callback" });
    return response;
  };

  const query = request.nextUrl.searchParams;
  if (!sameSecret(query.get("state"), request.cookies.get(STATE_COOKIE)?.value)) return finish("vencido");

  const { data } = await getRequestSupabase(request).auth.getUser();
  if (!data.user) return finish("sin-permiso");
  try {
    await getAdminUser(data.user.id);
  } catch {
    return finish("sin-permiso");
  }

  const code = query.get("code");
  if (!code) return finish("cancelado");
  try {
    return finish((await connectWithCode(code)) ?? "conectado");
  } catch (error) {
    console.error("social/callback:", error instanceof Error ? error.message : "error");
    return finish("error");
  }
}

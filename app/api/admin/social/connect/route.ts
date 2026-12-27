/** POST /api/admin/social/connect — Empieza la conexión con Meta (solo admin). */

import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { STATE_COOKIE, loginUrl, metaApp } from "@/lib/social/connection";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const app = metaApp();
  if (!app) {
    return NextResponse.json({ error: "Faltan META_APP_ID y META_APP_SECRET en Vercel." }, { status: 400 });
  }
  const state = randomBytes(24).toString("hex");
  const response = NextResponse.json({ success: true, url: loginUrl(app.id, state) });
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/social/callback",
    maxAge: 600,
  });
  return response;
}

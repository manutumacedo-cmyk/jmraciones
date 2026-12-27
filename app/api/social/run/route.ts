/**
 * POST /api/social/run — Publica lo que ya tiene que salir. Lo llama el reloj
 * de la base (private.social_tick), con una contraseña que solo está ahí.
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { metaApp } from "@/lib/social/connection";
import { decryptToken, sameSecret } from "@/lib/social/crypto";
import { graphRequest, uploadHostedVideo } from "@/lib/social/graph";
import { publishPost, type SocialPost } from "@/lib/social/publish";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const db = supabaseAdmin();
  const { data: connection } = await db.from("social_connection").select("*").eq("id", 1).single();
  if (!connection || !sameSecret(request.headers.get("x-run-secret"), connection.run_secret)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const app = metaApp();
  if (!app || !connection.page_token_encrypted || !connection.page_id || connection.needs_reconnect) {
    return NextResponse.json({ error: "Sin conexión con Meta" }, { status: 409 });
  }

  const token = decryptToken(connection.page_token_encrypted, app.secret);
  // Una por vuelta: así entra siempre en el minuto que da Vercel.
  const { data: posts, error } = await db.rpc("claim_social_posts", { max_posts: 1 });
  if (error) return NextResponse.json({ error: "No se pudo leer la agenda" }, { status: 500 });

  const results: Record<string, string> = {};
  for (const post of posts ?? []) {
    results[post.id] = await publishPost(post as unknown as SocialPost, {
      graph: (method, path, params) => graphRequest(method, path, params, { token, appSecret: app.secret }),
      uploadVideo: (videoId, url) => uploadHostedVideo(videoId, url, token),
      save: async (id, patch) => {
        const { error: saveError } = await db
          .from("social_posts")
          .update({ ...patch, updated_at: new Date().toISOString() })
          .eq("id", id);
        if (saveError) throw new Error(`No se pudo guardar: ${saveError.message}`);
      },
      onReconnect: async () => {
        await db.from("social_connection").update({ needs_reconnect: true }).eq("id", 1);
      },
      sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      pageId: connection.page_id,
      igUserId: connection.ig_user_id,
    });
  }
  return NextResponse.json({ success: true, results });
}

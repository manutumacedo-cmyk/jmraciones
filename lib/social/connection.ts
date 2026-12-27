/** Conexión con Meta: armar el permiso, guardar la página y leerla. Solo servidor. */

import { supabaseAdmin } from "../supabase";
import { SITE_URL } from "../site-url";
import { encryptToken } from "./crypto";
import { GRAPH_VERSION, graphRequest } from "./graph";

const SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "instagram_basic",
  "instagram_content_publish",
  "business_management",
];
const MAIN_INSTAGRAM = "jmraciones_uy";

export const REDIRECT_URI = `${SITE_URL}/api/social/callback`;
export const STATE_COOKIE = "jm_social_state";

export function metaApp() {
  const id = process.env.META_APP_ID?.trim();
  const secret = process.env.META_APP_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

export function loginUrl(appId: string, state: string) {
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    state,
  });
  const config = process.env.META_CONFIG_ID?.trim();
  if (config) params.set("config_id", config);
  else params.set("scope", SCOPES.join(","));
  return `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth?${params}`;
}

export type MetaPage = {
  id: string;
  name: string;
  access_token?: string;
  instagram_business_account?: { id: string; username?: string };
};

/** Nunca adivina entre varias: conectar la página equivocada publicaría en otro lado. */
export function choosePage(pages: MetaPage[]): MetaPage | string {
  const usable = pages.filter((page) => page.access_token && page.instagram_business_account);
  const main = usable.find((page) => page.instagram_business_account?.username === MAIN_INSTAGRAM);
  if (main) return main;
  if (usable.length === 1) return usable[0];
  if (usable.length > 1) return "varias-paginas";
  return pages.length > 0 ? "sin-instagram" : "sin-paginas";
}

export async function connectWithCode(code: string): Promise<string | null> {
  const app = metaApp();
  if (!app) return "faltan-claves";

  const short = await graphRequest<{ access_token: string }>("POST", "oauth/access_token", {
    client_id: app.id,
    client_secret: app.secret,
    redirect_uri: REDIRECT_URI,
    code,
  });
  const long = await graphRequest<{ access_token: string }>("POST", "oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: app.id,
    client_secret: app.secret,
    fb_exchange_token: short.access_token,
  });
  const auth = { token: long.access_token, appSecret: app.secret };
  const { data: pages } = await graphRequest<{ data: MetaPage[] }>(
    "GET",
    "me/accounts",
    { fields: "id,name,access_token,instagram_business_account{id,username}", limit: "100" },
    auth
  );
  const page = choosePage(pages ?? []);
  if (typeof page === "string") return page;

  // Meta pide renovar el permiso cada tanto: guardamos hasta cuándo dura.
  const debug = await graphRequest<{ data?: { data_access_expires_at?: number } }>("GET", "debug_token", {
    input_token: page.access_token,
    access_token: `${app.id}|${app.secret}`,
  }).catch(() => null);
  const expires = debug?.data?.data_access_expires_at;

  const { error } = await supabaseAdmin()
    .from("social_connection")
    .update({
      page_id: page.id,
      page_name: page.name,
      page_token_encrypted: encryptToken(page.access_token!, app.secret),
      ig_user_id: page.instagram_business_account!.id,
      ig_username: page.instagram_business_account!.username ?? null,
      connected_at: new Date().toISOString(),
      data_access_expires_at: expires ? new Date(expires * 1000).toISOString() : null,
      needs_reconnect: false,
    })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  return null;
}

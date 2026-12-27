/** Llamadas a la API de Meta. Solo servidor. */

import { createHmac } from "crypto";

export const GRAPH_VERSION = "v26.0";
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

/** Meta contestó con un error: se sabe que la operación NO se hizo. */
export class GraphError extends Error {
  constructor(
    message: string,
    readonly code?: number,
    readonly transient = false
  ) {
    super(message);
  }
  get needsReconnect() {
    return this.code === 190 || this.code === 102;
  }
}

type Params = Record<string, string | undefined>;
export type GraphCall = <T = Record<string, unknown>>(
  method: "GET" | "POST",
  path: string,
  params?: Params
) => Promise<T>;

async function readJson(response: Response) {
  const body = await response.json().catch(() => null);
  if (response.ok && body && !body.error) return body;
  const error = body?.error;
  // Un 5xx sin explicación no dice si la operación se hizo: no es GraphError.
  if (!error && response.status >= 500) throw new Error(`Meta respondió ${response.status}`);
  throw new GraphError(
    error?.error_user_msg || error?.message || `Meta respondió ${response.status}`,
    error?.code,
    error?.is_transient === true
  );
}

export async function graphRequest<T>(
  method: "GET" | "POST",
  path: string,
  params: Params = {},
  auth?: { token: string; appSecret: string }
): Promise<T> {
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined) form.set(key, value);
  if (auth) {
    form.set("access_token", auth.token);
    form.set("appsecret_proof", createHmac("sha256", auth.appSecret).update(auth.token).digest("hex"));
  }
  const signal = AbortSignal.timeout(25_000);
  const response =
    method === "GET"
      ? await fetch(`${GRAPH}/${path}?${form}`, { signal, cache: "no-store" })
      : await fetch(`${GRAPH}/${path}`, { method, body: form, signal, cache: "no-store" });
  return (await readJson(response)) as T;
}

/** Le pide a Meta que baje un video alojado en la web (paso 2 de un reel de Facebook). */
export async function uploadHostedVideo(videoId: string, fileUrl: string, token: string) {
  const response = await fetch(`https://rupload.facebook.com/video-upload/${GRAPH_VERSION}/${videoId}`, {
    method: "POST",
    headers: { Authorization: `OAuth ${token}`, file_url: fileUrl },
    signal: AbortSignal.timeout(45_000),
  });
  await readJson(response);
}

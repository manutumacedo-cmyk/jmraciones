/**
 * Publica una pieza, paso a paso, guardando en qué quedó antes de cada paso.
 *
 * Regla principal: antes de mandar publicar se guarda "publishing". Si después
 * no llega respuesta, la pieza queda en "check" y no se reintenta nunca sola:
 * mejor que falte una publicación a que salga repetida.
 */

import { GraphError, type GraphCall } from "./graph";

export type SocialPost = {
  id: number;
  network: string;
  kind: string;
  caption: string;
  media: string[];
  status: string;
  container_id: string | null;
  attempts: number;
};

export type PostPatch = Partial<{
  status: string;
  container_id: string | null;
  external_id: string;
  permalink: string | null;
  error: string | null;
  attempts: number;
  locked_until: string | null;
  published_at: string;
}>;

export type PublishDeps = {
  graph: GraphCall;
  uploadVideo: (videoId: string, url: string) => Promise<void>;
  save: (id: number, patch: PostPatch) => Promise<void>;
  onReconnect: () => Promise<void>;
  sleep: (ms: number) => Promise<void>;
  pageId: string;
  igUserId: string | null;
};

const MAX_ATTEMPTS = 3;
const isVideo = (url: string) => /\.mp4(\?|$)/i.test(url);
const message = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 500);

export async function publishPost(post: SocialPost, deps: PublishDeps): Promise<string> {
  let sending = false;
  /** Último paso: a partir de acá la pieza puede haber salido. */
  const send = async <T,>(call: () => Promise<T>) => {
    await deps.save(post.id, { status: "publishing" });
    sending = true;
    return call();
  };

  try {
    const result =
      post.network === "instagram"
        ? await publishInstagram(post, deps, send)
        : await publishFacebook(post, deps, send);
    if (!result) return "processing";
    await deps.save(post.id, {
      status: "published",
      external_id: result.id,
      permalink: result.permalink,
      error: null,
      published_at: new Date().toISOString(),
      locked_until: null,
    });
    return "published";
  } catch (error) {
    if (sending && !(error instanceof GraphError)) {
      await deps.save(post.id, {
        status: "check",
        error: `No llegó la respuesta de Meta. Mirá en la red si salió. (${message(error)})`,
        locked_until: null,
      });
      return "check";
    }
    if (error instanceof GraphError && error.needsReconnect) {
      await deps.onReconnect();
      await deps.save(post.id, { status: "scheduled", container_id: null, error: message(error), locked_until: null });
      return "reconnect";
    }
    const attempts = post.attempts + 1;
    const retry = attempts < MAX_ATTEMPTS;
    await deps.save(post.id, {
      status: retry ? "scheduled" : "failed",
      container_id: null,
      attempts,
      error: message(error),
      locked_until: null,
    });
    return retry ? "retry" : "failed";
  }
}

type Send = <T>(call: () => Promise<T>) => Promise<T>;
type Result = { id: string; permalink: string | null } | null;

async function publishInstagram(post: SocialPost, deps: PublishDeps, send: Send): Promise<Result> {
  const { graph, igUserId } = deps;
  if (!igUserId) throw new GraphError("La página de Facebook no tiene un Instagram conectado.");

  let container = post.container_id;
  if (!container) {
    container = await createInstagramContainer(post, graph, igUserId);
    await deps.save(post.id, { status: "processing", container_id: container });
  }

  // Las fotos están listas enseguida; un video puede llevar minutos. Si no
  // llega ahora, sigue en la próxima vuelta del reloj.
  for (let i = 0; i < 4; i++) {
    const state = await graph<{ status_code: string; status?: string }>("GET", container, {
      fields: "status_code,status",
    });
    if (state.status_code === "FINISHED") {
      const creation_id = container;
      const { id } = await send(() =>
        graph<{ id: string }>("POST", `${igUserId}/media_publish`, { creation_id })
      );
      return { id, permalink: await permalink(graph, id, "permalink") };
    }
    if (state.status_code !== "IN_PROGRESS") {
      throw new GraphError(state.status || `Instagram no pudo preparar la pieza (${state.status_code}).`);
    }
    if (i < 3) await deps.sleep(4000);
  }
  await deps.save(post.id, { locked_until: null });
  return null;
}

async function createInstagramContainer(post: SocialPost, graph: GraphCall, igUserId: string) {
  const create = async (params: Record<string, string | undefined>) =>
    (await graph<{ id: string }>("POST", `${igUserId}/media`, params)).id;
  const [first] = post.media;

  if (post.kind === "reel") {
    return create({ media_type: "REELS", video_url: first, caption: post.caption, share_to_feed: "true" });
  }
  if (post.kind === "story") {
    return create({ media_type: "STORIES", [isVideo(first) ? "video_url" : "image_url"]: first });
  }
  if (post.media.length === 1) return create({ image_url: first, caption: post.caption });

  const children: string[] = [];
  for (const url of post.media) children.push(await create({ image_url: url, is_carousel_item: "true" }));
  return create({ media_type: "CAROUSEL", children: children.join(","), caption: post.caption });
}

async function publishFacebook(post: SocialPost, deps: PublishDeps, send: Send): Promise<Result> {
  const { graph, pageId } = deps;
  const [first] = post.media;

  if (post.kind === "reel") {
    const { video_id } = await graph<{ video_id: string }>("POST", `${pageId}/video_reels`, {
      upload_phase: "start",
    });
    await deps.uploadVideo(video_id, first);
    await send(() =>
      graph("POST", `${pageId}/video_reels`, {
        upload_phase: "finish",
        video_id,
        video_state: "PUBLISHED",
        description: post.caption,
      })
    );
    return { id: video_id, permalink: `https://www.facebook.com/reel/${video_id}` };
  }

  const upload = async (url: string) =>
    (await graph<{ id: string }>("POST", `${pageId}/photos`, { url, published: "false" })).id;

  if (post.kind === "story") {
    if (isVideo(first)) throw new GraphError("Las historias de Facebook por ahora van solo con foto.");
    const photo_id = await upload(first);
    const { post_id } = await send(() =>
      graph<{ post_id: string }>("POST", `${pageId}/photo_stories`, { photo_id })
    );
    return { id: post_id, permalink: null };
  }

  const params: Record<string, string> = { message: post.caption };
  for (const [i, url] of post.media.entries()) {
    params[`attached_media[${i}]`] = JSON.stringify({ media_fbid: await upload(url) });
  }
  const { id } = await send(() => graph<{ id: string }>("POST", `${pageId}/feed`, params));
  return { id, permalink: await permalink(graph, id, "permalink_url") };
}

/** El link es un extra: si no llega, la publicación igual salió. */
async function permalink(graph: GraphCall, id: string, field: string) {
  try {
    return (await graph<Record<string, string>>("GET", id, { fields: field }))[field] ?? null;
  } catch {
    return null;
  }
}

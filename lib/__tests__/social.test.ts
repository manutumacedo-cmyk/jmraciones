import { describe, expect, it, vi } from "vitest";
import { choosePage } from "../social/connection";
import { decryptToken, encryptToken, sameSecret } from "../social/crypto";
import { GraphError } from "../social/graph";
import { publishPost, type PostPatch, type SocialPost } from "../social/publish";

const post = (over: Partial<SocialPost> = {}): SocialPost => ({
  id: 1,
  network: "instagram",
  kind: "photos",
  caption: "Hola",
  media: ["https://x/1.jpg"],
  status: "scheduled",
  container_id: null,
  attempts: 0,
  ...over,
});

function setup(reply: (method: string, path: string, params: Record<string, string>) => unknown) {
  const calls: { method: string; path: string; params: Record<string, string> }[] = [];
  const saves: PostPatch[] = [];
  const deps = {
    graph: vi.fn(async (method: string, path: string, params = {}) => {
      calls.push({ method, path, params });
      return reply(method, path, params);
    }) as never,
    uploadVideo: vi.fn(async () => {}),
    save: vi.fn(async (_id: number, patch: PostPatch) => void saves.push(patch)),
    onReconnect: vi.fn(async () => {}),
    sleep: vi.fn(async () => {}),
    pageId: "PAGE",
    igUserId: "IG",
  };
  return { deps, calls, saves, last: () => saves[saves.length - 1] };
}

const instagram = (over: Record<string, () => unknown> = {}) => {
  let n = 0;
  return (method: string, path: string) => {
    for (const key of Object.keys(over)) if (path.endsWith(key)) return over[key]();
    if (path === "IG/media") return { id: `C${++n}` };
    if (path === "IG/media_publish") return { id: "POST1" };
    if (method === "GET" && path.startsWith("C")) return { status_code: "FINISHED" };
    return { permalink: "https://instagram.com/p/1" };
  };
};

describe("publishPost en Instagram", () => {
  it("publica un carrusel en orden y guarda el link", async () => {
    const t = setup(instagram());
    expect(await publishPost(post({ media: ["https://x/1.jpg", "https://x/2.jpg"] }), t.deps)).toBe("published");
    expect(t.calls[2].params).toMatchObject({ media_type: "CAROUSEL", children: "C1,C2", caption: "Hola" });
    expect(t.last()).toMatchObject({ status: "published", external_id: "POST1" });
  });

  it("guarda 'publishing' antes de mandar publicar", async () => {
    const t = setup(instagram({ media_publish: () => { throw new Error("se cortó"); } }));
    expect(await publishPost(post(), t.deps)).toBe("check");
    expect(t.saves.map((s) => s.status)).toEqual(["processing", "publishing", "check"]);
  });

  it("si Meta rechaza, reintenta y a la tercera se rinde", async () => {
    const reject = instagram({ media_publish: () => { throw new GraphError("no"); } });
    const first = setup(reject);
    expect(await publishPost(post(), first.deps)).toBe("retry");
    expect(first.last()).toMatchObject({ status: "scheduled", attempts: 1, container_id: null });
    const third = setup(reject);
    expect(await publishPost(post({ attempts: 2 }), third.deps)).toBe("failed");
  });

  it("un reel que sigue procesando queda para la próxima vuelta", async () => {
    const t = setup(instagram({ C1: () => ({ status_code: "IN_PROGRESS" }) }));
    expect(await publishPost(post({ kind: "reel", media: ["https://x/v.mp4"] }), t.deps)).toBe("processing");
    expect(t.calls.some((c) => c.path === "IG/media_publish")).toBe(false);
  });

  it("retoma un reel sin volver a crearlo", async () => {
    const t = setup(instagram());
    await publishPost(post({ kind: "reel", status: "processing", container_id: "C9" }), t.deps);
    expect(t.calls.some((c) => c.path === "IG/media")).toBe(false);
  });

  it("con el permiso vencido avisa y no gasta un intento", async () => {
    const t = setup(() => { throw new GraphError("token", 190); });
    expect(await publishPost(post(), t.deps)).toBe("reconnect");
    expect(t.deps.onReconnect).toHaveBeenCalled();
    expect(t.last().attempts).toBeUndefined();
  });
});

describe("publishPost en Facebook", () => {
  it("sube las fotos ocultas y las junta en una sola publicación", async () => {
    let n = 0;
    const t = setup((_m, path) => (path === "PAGE/photos" ? { id: `F${++n}` } : { id: "PAGE_9", permalink_url: "u" }));
    expect(
      await publishPost(post({ network: "facebook", media: ["https://x/1.jpg", "https://x/2.jpg"] }), t.deps)
    ).toBe("published");
    expect(t.calls[0].params.published).toBe("false");
    expect(t.calls[2]).toMatchObject({
      path: "PAGE/feed",
      params: { message: "Hola", "attached_media[0]": '{"media_fbid":"F1"}', "attached_media[1]": '{"media_fbid":"F2"}' },
    });
  });
});

describe("conexión", () => {
  const page = (id: string, username?: string) => ({
    id,
    name: id,
    access_token: "t",
    instagram_business_account: username ? { id: `ig${id}`, username } : undefined,
  });
  it("elige JM Raciones y nunca adivina entre otras", () => {
    expect(choosePage([page("1", "otra"), page("2", "jmraciones_uy")])).toMatchObject({ id: "2" });
    expect(choosePage([page("1", "a"), page("2", "b")])).toBe("varias-paginas");
    expect(choosePage([page("1")])).toBe("sin-instagram");
    expect(choosePage([])).toBe("sin-paginas");
  });
  it("cifra el token y solo lo abre con la misma clave", () => {
    const stored = encryptToken("EAAB-secreto", "clave");
    expect(stored).not.toContain("secreto");
    expect(decryptToken(stored, "clave")).toBe("EAAB-secreto");
    expect(() => decryptToken(stored, "otra")).toThrow();
  });
  it("no acepta contraseñas vacías", () => {
    expect(sameSecret("", "")).toBe(false);
    expect(sameSecret(null, undefined)).toBe(false);
    expect(sameSecret("a", "a")).toBe(true);
  });
});

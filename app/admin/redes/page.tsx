/** /admin/redes — Conexión con Meta y agenda de publicaciones. */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";

type Post = {
  id: number;
  network: string;
  kind: string;
  caption: string;
  media: string[];
  scheduled_at: string;
  status: string;
  permalink: string | null;
  error: string | null;
};
type Data = {
  hasKeys: boolean;
  connection: {
    page_name: string | null;
    ig_username: string | null;
    connected_at: string | null;
    data_access_expires_at: string | null;
    needs_reconnect: boolean;
  };
  posts: Post[];
};

const RESULTS: Record<string, string> = {
  conectado: "Listo, quedó conectado.",
  cancelado: "No se dio el permiso en Facebook. Probá de nuevo.",
  vencido: "Pasó mucho tiempo. Tocá Conectar otra vez.",
  "sin-permiso": "Tenés que entrar como administrador.",
  "sin-paginas": "Facebook no compartió ninguna página. Conectá de nuevo y marcá JM Raciones.",
  "sin-instagram": "La página no tiene un Instagram profesional vinculado, o no lo marcaste al dar el permiso.",
  "varias-paginas": "Hay varias páginas. Conectá de nuevo y marcá solo JM Raciones.",
  "faltan-claves": "Faltan las claves de Meta en Vercel.",
  error: "Meta rechazó la conexión. Sacale una captura a esta pantalla y mandásela a Claude.",
};
const STATUS: Record<string, string> = {
  draft: "En pausa",
  scheduled: "Programada",
  processing: "Preparándose",
  publishing: "Publicando",
  published: "Publicada",
  failed: "No salió",
  check: "Revisar a mano",
};
const KINDS: Record<string, string> = { photos: "Publicación", reel: "Reel", story: "Historia" };

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("es-UY", {
    timeZone: "America/Montevideo",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function AdminSocialPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [data, setData] = useState<Data | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/social", { headers: { Authorization: `Bearer ${token}` } });
    const body = await response.json().catch(() => null);
    if (response.ok && body) setData(body.data);
    else setMessage(body?.error ?? "No se pudo cargar.");
  }, [token]);

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("resultado");
    if (result) setMessage(RESULTS[result] ?? null);
  }, []);
  useEffect(() => {
    if (token) load();
  }, [token, load]);

  const connect = async () => {
    const response = await fetch("/api/admin/social/connect", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await response.json().catch(() => null);
    if (response.ok && body?.url) window.location.href = body.url;
    else setMessage(body?.error ?? "No se pudo conectar.");
  };

  const toggle = async (post: Post) => {
    const response = await fetch("/api/admin/social", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, action: post.status === "scheduled" ? "pause" : "resume" }),
    });
    const body = await response.json().catch(() => null);
    setMessage(response.ok ? null : (body?.error ?? "No se pudo guardar."));
    load();
  };

  if (tokenLoading || (!data && !message)) {
    return <div className="text-center text-gray-600 py-8">Cargando...</div>;
  }
  const connection = data?.connection;
  const connected = Boolean(connection?.connected_at) && !connection?.needs_reconnect;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Redes</h1>
      {message && (
        <p role="status" className="mb-6 p-4 rounded-lg bg-white border border-gray-200 text-gray-900">
          {message}
        </p>
      )}
      {data && (
        <>
          <section className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Conexión con Instagram y Facebook</h2>
            <p className="text-gray-700 mb-4">
              {connected
                ? `Conectado: @${connection?.ig_username} en Instagram y ${connection?.page_name} en Facebook.`
                : connection?.needs_reconnect
                  ? "Se venció el permiso. Hasta que conectes de nuevo no sale ninguna publicación."
                  : data.hasKeys
                    ? "Todavía no está conectado."
                    : "Primero hay que cargar las claves de Meta en Vercel."}
              {connected && connection?.data_access_expires_at && (
                <> El permiso dura hasta el {formatDate(connection.data_access_expires_at)}.</>
              )}
            </p>
            <button onClick={connect} disabled={!data.hasKeys} className="btn-primary disabled:opacity-50">
              {connected ? "Renovar conexión" : "Conectar"}
            </button>
          </section>

          <section className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Publicaciones</h2>
            {data.posts.length === 0 && <p className="text-gray-700">No hay ninguna programada.</p>}
            <ul className="divide-y divide-gray-200">
              {data.posts.map((post) => (
                <li key={post.id} className="py-4 flex gap-4">
                  {/\.mp4/i.test(post.media[0]) ? (
                    <video src={post.media[0]} muted preload="metadata" className="w-16 h-20 object-cover rounded-sm bg-gray-100" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.media[0]} alt="" loading="lazy" className="w-16 h-20 object-cover rounded-sm bg-gray-100" />
                  )}
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-bold text-gray-900">
                      {formatDate(post.scheduled_at)} · {post.network === "instagram" ? "Instagram" : "Facebook"} ·{" "}
                      {KINDS[post.kind] ?? post.kind}
                    </p>
                    <p className="text-gray-700 truncate">{post.caption || "Sin texto"}</p>
                    <p className="text-gray-700">
                      {STATUS[post.status] ?? post.status}
                      {post.permalink && (
                        <>
                          {" · "}
                          <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="underline">
                            Ver
                          </a>
                        </>
                      )}
                    </p>
                    {post.error && post.status !== "published" && <p className="text-danger">{post.error}</p>}
                  </div>
                  {(post.status === "scheduled" || post.status === "draft") && (
                    <button onClick={() => toggle(post)} className="self-start text-sm font-bold underline text-forest-900">
                      {post.status === "scheduled" ? "Pausar" : "Programar"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

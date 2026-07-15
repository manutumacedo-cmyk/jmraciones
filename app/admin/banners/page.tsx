/**
 * /admin/banners — Gestión del carrusel promocional de la landing
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface Banner {
  id: number;
  image_url: string;
  media_type: "image" | "video";
  // placement es TEXT libre en la DB; los valores conocidos se listan en PLACEMENT_LABELS.
  placement: string;
  title: string | null;
  subtitle: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
}

// Ubicaciones donde se renderizan los banners. Agregar acá una clave nueva
// (no requiere migración: la columna placement es TEXT libre) y consumirla en
// el componente correspondiente con fetch("/api/banners?placement=...").
const PLACEMENT_LABELS: Record<string, string> = {
  hero: "Carrusel principal (catálogo)",
  brands: "Marcas / animaciones",
  promo: "Franja de ofertas",
  // --- Home (app/page.tsx) ---
  home_hero_left: "Home · Slot hero izquierda",
  home_hero_center: "Home · Slot hero centro",
  home_hero_right: "Home · Slot hero derecha",
  home_promo_wide: "Home · Slot ancho inferior",
};

const EMPTY_FORM = {
  image_url: "",
  media_type: "image" as "image" | "video",
  placement: "hero" as string,
  title: "",
  subtitle: "",
  link_url: "",
  sort_order: 0,
  is_active: true,
};

export default function AdminBannersPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadBanners = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/banners", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load banners");
      const data = await res.json();
      setBanners(data.data || []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error cargando banners",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (tokenLoading || !token) return;
    loadBanners();
  }, [token, tokenLoading, loadBanners]);

  function startEdit(banner: Banner) {
    setEditingId(banner.id);
    setForm({
      image_url: banner.image_url,
      media_type: banner.media_type,
      placement: banner.placement,
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      link_url: banner.link_url || "",
      sort_order: banner.sort_order,
      is_active: banner.is_active,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit() {
    if (!form.image_url) {
      setMessage({ type: "error", text: "Subí una imagen antes de guardar" });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const endpoint = editingId
        ? `/api/admin/banners/${editingId}`
        : "/api/admin/banners";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to save banner");

      setMessage({ type: "success", text: "Banner guardado correctamente" });
      cancelEdit();
      await loadBanners();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error guardando banner",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/banners/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete banner");
      await loadBanners();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error eliminando banner",
      });
    } finally {
      setIsSaving(false);
    }
  }

  if (tokenLoading || isLoading) {
    return <div className="text-center text-gray-600 py-8">Cargando banners...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Banners</h1>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Formulario */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingId ? "Editar Banner" : "Nuevo Banner"}
            </h2>

            <div className="space-y-4">
              <ImageUploader
                bucket="banners"
                value={form.image_url}
                mediaType={form.media_type}
                allowVideo
                onUploaded={(url, mediaType) =>
                  setForm((f) => ({ ...f, image_url: url, media_type: mediaType }))
                }
                label="Imagen o video"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ubicación en la página
                </label>
                <select
                  value={form.placement}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      placement: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(PLACEMENT_LABELS).map(([value, labelText]) => (
                    <option key={value} value={value}>
                      {labelText}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subtítulo</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link (opcional)
                </label>
                <input
                  type="text"
                  value={form.link_url}
                  onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))}
                  placeholder="/catalog"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Orden</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-3 text-sm font-medium text-gray-700">
                  Activo
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isSaving ? "Guardando..." : editingId ? "Actualizar" : "Crear"}
                </button>
                {editingId && (
                  <button
                    onClick={cancelEdit}
                    className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Lista */}
        <div className="lg:col-span-2 space-y-4">
          {banners.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 text-center text-gray-600">
              No hay banners todavía. Creá el primero desde el formulario.
            </div>
          ) : (
            banners.map((banner) => (
              <div
                key={banner.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row gap-4"
              >
                {banner.media_type === "video" ? (
                  <video
                    src={banner.image_url}
                    muted
                    className="w-full sm:w-32 h-32 sm:h-20 object-cover rounded-lg flex-shrink-0"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={banner.image_url}
                    alt=""
                    className="w-full sm:w-32 h-32 sm:h-20 object-cover rounded-lg flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900">
                      {banner.title || "(sin título)"}
                    </h3>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        banner.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {banner.is_active ? "Activo" : "Inactivo"}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {PLACEMENT_LABELS[banner.placement] ?? banner.placement}
                    </span>
                    {banner.media_type === "video" && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                        Video
                      </span>
                    )}
                  </div>
                  {banner.subtitle && (
                    <p className="text-sm text-gray-600">{banner.subtitle}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">Orden: {banner.sort_order}</p>
                </div>
                <div className="flex flex-row sm:flex-col gap-4 sm:gap-2">
                  <button
                    onClick={() => startEdit(banner)}
                    className="text-blue-600 hover:underline text-sm font-semibold"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="text-red-600 hover:underline text-sm font-semibold"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

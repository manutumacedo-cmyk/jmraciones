/**
 * /admin/banners — Gestión del carrusel promocional de la landing
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { BannerForm, type BannerFormValues } from "@/components/admin/BannerForm";
import { BannerListItem, type Banner } from "@/components/admin/BannerListItem";
import { PlacementMap } from "@/components/admin/PlacementMap";

const EMPTY_FORM: BannerFormValues = {
  image_url: "",
  media_type: "image",
  placement: "home_promo_wide",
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
  const [form, setForm] = useState<BannerFormValues>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [placementFilter, setPlacementFilter] = useState<string>("all");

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

  /** Empezar una promoción nueva ya apuntada a una ubicación concreta. */
  function startCreateAt(placement: string) {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, placement });
    setPlacementFilter(placement);
  }

  async function handleSubmit() {
    if (!form.image_url) {
      setMessage({ type: "error", text: "Subí una imagen antes de guardar" });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const endpoint = editingId ? `/api/admin/banners/${editingId}` : "/api/admin/banners";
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

  async function handleToggleActive(banner: Banner) {
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !banner.is_active }),
      });
      if (!res.ok) throw new Error("Failed to update banner");
      await loadBanners();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error actualizando banner",
      });
    }
  }

  const visibleBanners =
    placementFilter === "all" ? banners : banners.filter((b) => b.placement === placementFilter);

  if (tokenLoading || isLoading) {
    return (
      <div className="text-center text-ink-500 py-8">Cargando promociones...</div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Promociones</h1>
        <p className="text-sm text-ink-500">
          Imágenes, anuncios y videos que se muestran en la web.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md text-sm ${
            message.type === "success"
              ? "bg-cream-100 text-forest-900"
              : "bg-danger/10 text-danger"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-1 space-y-5">
          <BannerForm
            form={form}
            onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
            isEditing={editingId !== null}
            isSaving={isSaving}
            onSubmit={handleSubmit}
            onCancel={cancelEdit}
          />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <PlacementMap
            banners={banners}
            value={placementFilter}
            onChange={setPlacementFilter}
            onAddTo={startCreateAt}
          />

          {visibleBanners.length === 0 ? (
            <div className="bg-card rounded-md shadow-card p-6 border border-ink-200 text-center text-ink-500">
              {banners.length === 0
                ? "Todavía no cargaste promociones. Creá la primera desde el formulario."
                : "No hay promociones en esta ubicación."}
            </div>
          ) : (
            visibleBanners.map((banner) => (
              <BannerListItem
                key={banner.id}
                banner={banner}
                onToggleActive={() => handleToggleActive(banner)}
                onEdit={() => startEdit(banner)}
                onDelete={() => handleDelete(banner.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

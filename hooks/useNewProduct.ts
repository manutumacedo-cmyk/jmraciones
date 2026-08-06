/**
 * useNewProduct — estado y guardado del alta de producto (/admin/products/new).
 *
 * Guarda en dos pasos (producto y después su primera ración) porque la API
 * los expone por separado. Si la ración falla, el producto ya creado no se
 * pierde: se avisa y se manda a la ficha a completarlo a mano.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { buildSku, uniqueProductSlug } from "@/lib/product-form";

export interface Category {
  id: number;
  name: string;
}
export interface Brand {
  id: number;
  name: string;
}

const EMPTY_FORM = {
  name: "",
  image_url: "",
  media_type: "image" as "image" | "video",
  category_id: "",
  brand_id: "",
  variantName: "",
  variantPrice: "",
  variantStock: "",
  // avanzado
  description: "",
  discount_percent: "",
  tags: "",
  variantCostPrice: "",
  variantWeightKg: "",
};

export type NewProductForm = typeof EMPTY_FORM;

export function useNewProduct(token: string | null) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [usedSlugs, setUsedSlugs] = useState<string[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Producto ya creado cuando el guardado falló a mitad (ver handleSubmit). */
  const [createdProductId, setCreatedProductId] = useState<number | null>(null);

  const updateForm = useCallback((patch: Partial<NewProductForm>) => {
    setForm((f) => ({ ...f, ...patch }));
  }, []);

  useEffect(() => {
    fetch("/api/catalog-filters")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.data.categories);
          setBrands(data.data.brands);
        }
      })
      .catch(() => {
        /* los selects quedan vacíos; el alta rápida de categoría sigue disponible */
      });
  }, []);

  // Los slugs ya usados sirven para no chocar con la restricción UNIQUE de
  // products.slug: si el nombre se repite, se numera automáticamente.
  useEffect(() => {
    if (!token) return;
    fetch("/api/admin/products", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUsedSlugs(data.data.map((p: { slug: string }) => p.slug));
        }
      })
      .catch(() => {
        /* sin la lista igual se intenta crear; la API avisa si el slug choca */
      });
  }, [token]);

  const handleSubmit = useCallback(async () => {
    const missing = [
      // La foto entra en el mínimo: sin ella la card del catálogo queda con un
      // placeholder gris y el dueño no se entera hasta ver la tienda publicada.
      !form.image_url && "foto del producto",
      !form.name.trim() && "nombre del producto",
      !form.category_id && "categoría",
      !form.variantName.trim() && "presentación",
      !form.variantPrice && "precio de venta",
    ].filter(Boolean);

    if (missing.length > 0) {
      setError(`Falta completar: ${missing.join(", ")}`);
      return;
    }

    setIsSaving(true);
    setError(null);

    // La dirección web sale siempre del nombre: no se pide ni se edita.
    const slug = uniqueProductSlug(form.name, usedSlugs);
    const price = Number(form.variantPrice);
    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    let productId: number | null = null;

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          slug,
          name: form.name.trim(),
          description: form.description || undefined,
          category_id: Number(form.category_id),
          brand_id: form.brand_id ? Number(form.brand_id) : undefined,
          // El precio "desde" del producto arranca igual al de su primera
          // presentación; se recalcula al agregar más raciones.
          base_price: price,
          discount_percent: form.discount_percent
            ? Number(form.discount_percent)
            : undefined,
          image_url: form.image_url || undefined,
          media_type: form.media_type,
          tags: form.tags
            ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "No se pudo crear el producto");
      }

      productId = (await res.json()).data.id as number;

      const variantRes = await fetch(`/api/admin/products/${productId}/variants`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          sku: buildSku(slug, form.variantName),
          name: form.variantName.trim(),
          price,
          cost_price: form.variantCostPrice ? Number(form.variantCostPrice) : undefined,
          stock: form.variantStock ? Number(form.variantStock) : 0,
          weight_kg: form.variantWeightKg ? Number(form.variantWeightKg) : undefined,
        }),
      });

      if (!variantRes.ok) {
        const data = await variantRes.json();
        throw new Error(data.error || "No se pudo crear la presentación");
      }

      router.push(`/admin/products/${productId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error creando producto";
      setError(
        productId
          ? `El producto se creó, pero la presentación falló (${message}). Agregala desde la ficha del producto para que aparezca en el catálogo.`
          : message
      );
      setCreatedProductId(productId);
      setIsSaving(false);
    }
  }, [form, router, token, usedSlugs]);

  return {
    form,
    updateForm,
    categories,
    brands,
    setCategories,
    setBrands,
    isSaving,
    error,
    createdProductId,
    handleSubmit,
  };
}

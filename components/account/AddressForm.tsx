/**
 * AddressForm — alta/edición inline de una dirección. Antes esto vivía en
 * páginas /profile/addresses/new y /profile/addresses/[id] que no existían
 * (los links tiraban 404); ahora es un formulario embebido en la tarjeta.
 */

"use client";

import { useState } from "react";

export interface AddressFormValues {
  label: string;
  address: string;
  city: string;
  postal_code: string;
  phone: string;
  is_default: boolean;
}

const EMPTY: AddressFormValues = {
  label: "",
  address: "",
  city: "",
  postal_code: "",
  phone: "",
  is_default: false,
};

interface AddressFormProps {
  initialValues?: AddressFormValues;
  onSubmit: (values: AddressFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

export function AddressForm({
  initialValues = EMPTY,
  onSubmit,
  onCancel,
  submitLabel,
}: AddressFormProps) {
  const [values, setValues] = useState<AddressFormValues>(initialValues);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function set<K extends keyof AddressFormValues>(key: K, value: AddressFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la dirección");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-lime-100/40 rounded-md border border-lime-500/40">
      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-ink-500 mb-1">Etiqueta</label>
          <input
            required
            type="text"
            placeholder="Casa, Trabajo…"
            value={values.label}
            onChange={(e) => set("label", e.target.value)}
            className="input-base"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-500 mb-1">Teléfono</label>
          <input
            required
            type="tel"
            placeholder="+598 9x xxx xxx"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            className="input-base"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-ink-500 mb-1">Dirección</label>
        <input
          required
          type="text"
          placeholder="Calle, número, apto."
          value={values.address}
          onChange={(e) => set("address", e.target.value)}
          className="input-base"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-ink-500 mb-1">Ciudad</label>
          <input
            required
            type="text"
            value={values.city}
            onChange={(e) => set("city", e.target.value)}
            className="input-base"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-500 mb-1">Código postal</label>
          <input
            required
            type="text"
            value={values.postal_code}
            onChange={(e) => set("postal_code", e.target.value)}
            className="input-base"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-900">
        <input
          type="checkbox"
          checked={values.is_default}
          onChange={(e) => set("is_default", e.target.checked)}
          className="h-4 w-4 accent-lime-500"
        />
        Usar como dirección predeterminada
      </label>

      <div className="flex gap-2 pt-1">
        <button type="submit" disabled={isSaving} className="btn-primary py-2 px-5 text-sm disabled:opacity-50">
          {isSaving ? "Guardando…" : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-5 py-2 text-sm font-semibold text-ink-500 hover:text-ink-900 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

/**
 * AddressSection — lista de direcciones guardadas + alta rápida inline.
 * Dueño de su propio fetch/estado; solo reporta hacia afuera cuál está elegida.
 */

"use client";

import { useCallback, useEffect, useState } from "react";

export interface Address {
  id: number;
  label: string;
  address: string;
  city: string;
  postal_code: string;
  phone?: string;
  is_default: boolean;
}

const EMPTY_ADDRESS_FORM = {
  label: "",
  address: "",
  city: "",
  postal_code: "",
  phone: "",
  is_default: false,
};

interface AddressSectionProps {
  selectedAddressId: number | null;
  onSelect: (id: number) => void;
}

export function AddressSection({ selectedAddressId, onSelect }: AddressSectionProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_ADDRESS_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAddresses = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/user/addresses");
      if (!res.ok) throw new Error("Error cargando direcciones");
      const data = await res.json();
      setAddresses(data.data || []);

      const defaultAddr = data.data?.find((a: Address) => a.is_default);
      if (defaultAddr) onSelect(defaultAddr.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando direcciones");
    } finally {
      setIsLoading(false);
    }
  }, [onSelect]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  async function handleCreate() {
    if (!form.address || !form.city || !form.phone) {
      setError("Completá dirección, ciudad y teléfono");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, label: form.label.trim() || "Casa" }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error guardando dirección");
      }
      const { data } = await res.json();
      setAddresses((prev) => [data, ...prev]);
      onSelect(data.id);
      setForm(EMPTY_ADDRESS_FORM);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error guardando dirección");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="text-gray-600">Cargando direcciones...</p>;
  }

  return (
    <>
      {addresses.length === 0 && !showForm && (
        <p className="text-gray-600 mb-4">No tenés direcciones guardadas todavía</p>
      )}

      {addresses.length > 0 && (
        <div className="space-y-3 mb-4">
          {addresses.map((addr) => (
            <label
              key={addr.id}
              className={`block p-4 border rounded-lg cursor-pointer transition-all ${
                selectedAddressId === addr.id
                  ? "border-forest-900 bg-cream-100"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex gap-3">
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={selectedAddressId === addr.id}
                  onChange={(e) => onSelect(Number(e.target.value))}
                  className="mt-1"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {addr.label}
                    {addr.is_default && (
                      <span className="ml-2 inline-block bg-cream-100 text-forest-900 text-xs font-bold px-2 py-0.5 rounded">
                        Predeterminada
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-gray-600">{addr.address}</p>
                  <p className="text-sm text-gray-600">
                    {addr.city} {addr.postal_code}
                  </p>
                  {addr.phone && <p className="text-sm text-gray-600">{addr.phone}</p>}
                </div>
              </div>
            </label>
          ))}
        </div>
      )}

      {!showForm && addresses.length > 0 && (
        <button
          onClick={() => setShowForm(true)}
          className="text-forest-900 hover:underline font-semibold text-sm"
        >
          + Agregar otra dirección
        </button>
      )}

      {(showForm || addresses.length === 0) && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-3 mt-2">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              aria-label="Nombre de la dirección"
              placeholder="Nombre (Casa, Trabajo…)"
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
            <input
              type="text"
              aria-label="Teléfono"
              inputMode="tel"
              placeholder="Teléfono"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>
          <input
            type="text"
            aria-label="Dirección"
            placeholder="Calle, número, apto"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              aria-label="Ciudad o barrio"
              placeholder="Ciudad o barrio"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
            <input
              type="text"
              aria-label="Código postal, opcional"
              placeholder="Código postal (opcional)"
              value={form.postal_code}
              onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.is_default}
              onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))}
            />
            Usar como dirección predeterminada
          </label>
          <div className="flex gap-3">
            <button
              onClick={handleCreate}
              disabled={isSaving}
              className="btn-primary px-4 py-2 disabled:opacity-50"
            >
              {isSaving ? "Guardando..." : "Guardar dirección"}
            </button>
            {addresses.length > 0 && (
              <button
                onClick={() => {
                  setShowForm(false);
                  setForm(EMPTY_ADDRESS_FORM);
                  setError(null);
                }}
                className="px-4 py-2 text-gray-700 hover:underline text-sm font-semibold"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

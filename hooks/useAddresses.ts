/**
 * useAddresses — carga y CRUD de las direcciones del usuario autenticado.
 * Separa el fetch de la presentación (Profile page / AddressCard).
 */

import { useCallback, useState } from "react";
import type { AddressFormValues } from "@/components/account/AddressForm";

export interface Address extends AddressFormValues {
  id: number;
}

export function useAddresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/addresses");
      if (!res.ok) throw new Error("Error cargando direcciones");
      const data = await res.json();
      setAddresses(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando direcciones");
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function createAddress(values: AddressFormValues) {
    const res = await fetch("/api/user/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "No se pudo crear la dirección");
    }
    await load();
  }

  async function updateAddress(id: number, values: AddressFormValues) {
    const res = await fetch(`/api/user/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "No se pudo actualizar la dirección");
    }
    await load();
  }

  async function deleteAddress(id: number) {
    const res = await fetch(`/api/user/addresses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "No se pudo eliminar la dirección");
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  return { addresses, isLoading, error, load, createAddress, updateAddress, deleteAddress };
}

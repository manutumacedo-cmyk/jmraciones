/**
 * AddressCard — una dirección guardada, con edición inline y borrado con
 * confirmación en dos toques (sin window.confirm, mobile-friendly).
 */

"use client";

import { useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { AddressForm, type AddressFormValues } from "./AddressForm";
import type { Address } from "@/hooks/useAddresses";

interface AddressCardProps {
  address: Address;
  onUpdate: (id: number, values: AddressFormValues) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function AddressCard({ address, onUpdate, onDelete }: AddressCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isEditing) {
    return (
      <AddressForm
        initialValues={address}
        submitLabel="Guardar cambios"
        onCancel={() => setIsEditing(false)}
        onSubmit={async (values) => {
          await onUpdate(address.id, values);
          setIsEditing(false);
        }}
      />
    );
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete(address.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar");
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  }

  return (
    <div className="border border-ink-200 rounded-md p-4 hover:shadow-card transition-shadow">
      <div className="flex justify-between items-start mb-2 gap-3">
        <h3 className="font-semibold text-ink-900 flex items-center gap-2 flex-wrap">
          {address.label}
          {address.is_default && (
            <span className="inline-block bg-cream-100 text-forest-700 text-xs font-bold px-2 py-0.5 rounded-full">
              Predeterminada
            </span>
          )}
        </h3>

        {confirmingDelete ? (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="text-xs font-semibold text-danger">¿Eliminar?</span>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-1.5 rounded-full bg-danger text-white disabled:opacity-50"
              aria-label="Confirmar eliminar"
            >
              <Check size={14} />
            </button>
            <button
              onClick={() => setConfirmingDelete(false)}
              className="p-1.5 rounded-full bg-ink-200 text-ink-700"
              aria-label="Cancelar"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 rounded-full text-ink-500 hover:bg-cream-100 hover:text-forest-700 transition-colors"
              aria-label="Editar dirección"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setConfirmingDelete(true)}
              className="p-2 rounded-full text-ink-500 hover:bg-red-50 hover:text-danger transition-colors"
              aria-label="Eliminar dirección"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <p className="text-ink-500 text-sm">{address.address}</p>
      <p className="text-ink-500 text-sm">
        {address.city} {address.postal_code}
      </p>
      {address.phone && <p className="text-ink-500 text-sm">{address.phone}</p>}
      {error && <p className="text-xs text-danger mt-2">{error}</p>}
    </div>
  );
}

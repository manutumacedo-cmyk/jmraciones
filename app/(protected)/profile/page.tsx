/**
 * /profile — Perfil del usuario autenticado
 * Información personal (editable) y direcciones guardadas (alta/edición/borrado)
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAddresses } from "@/hooks/useAddresses";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressCard } from "@/components/account/AddressCard";
import { AddressForm } from "@/components/account/AddressForm";

export default function ProfilePage() {
  const { user, dbUser, updateProfile } = useAuth();
  const { addresses, isLoading: isLoadingAddresses, error, load, createAddress, updateAddress, deleteAddress } =
    useAddresses();

  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setFullName(dbUser?.full_name || "");
    setPhone(dbUser?.phone || "");
  }, [dbUser]);

  const initial = user?.email?.[0].toUpperCase() || "U";

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingInfo(true);
    setInfoError(null);
    try {
      await updateProfile({ full_name: fullName, phone });
      setIsEditingInfo(false);
    } catch (err) {
      setInfoError(err instanceof Error ? err.message : "No se pudo guardar");
    } finally {
      setIsSavingInfo(false);
    }
  }

  return (
    <AccountShell title="Mi Perfil" subtitle="Tu información personal y direcciones de envío">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Datos personales */}
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-forest-900 text-cream-50 flex items-center justify-center font-display text-2xl font-bold flex-shrink-0">
                {initial}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-forest-900">
                  {dbUser?.full_name || "Sin nombre"}
                </h2>
                <p className="text-ink-500 text-sm tabular-nums">{user?.email}</p>
              </div>
            </div>

            {isEditingInfo ? (
              <form onSubmit={handleSaveInfo} className="space-y-4">
                {infoError && <p className="text-sm text-danger">{infoError}</p>}
                <div>
                  <label className="block text-sm font-medium text-ink-900 mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-900 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+598 9x xxx xxx"
                    className="input-base"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSavingInfo}
                    className="btn-primary py-2 px-5 text-sm disabled:opacity-50"
                  >
                    {isSavingInfo ? "Guardando…" : "Guardar cambios"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingInfo(false)}
                    className="px-5 py-2 text-sm font-semibold text-ink-500 hover:text-ink-900"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-ink-200">
                  <span className="text-sm text-ink-500">Teléfono</span>
                  <span className="text-sm text-ink-900 font-medium">{dbUser?.phone || "—"}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-ink-200">
                  <span className="text-sm text-ink-500">Miembro desde</span>
                  <span className="text-sm text-ink-900 font-medium">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString("es-UY")
                      : "—"}
                  </span>
                </div>
                <button
                  onClick={() => setIsEditingInfo(true)}
                  className="flex items-center gap-1.5 mt-2 text-sm font-semibold text-forest-700 hover:underline"
                >
                  <Pencil size={14} /> Editar información
                </button>
              </div>
            )}
          </div>

          {/* Direcciones */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-xl font-bold text-forest-900">
                Mis Direcciones
              </h2>
              {!isAddingAddress && (
                <button
                  onClick={() => setIsAddingAddress(true)}
                  className="flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline"
                >
                  <Plus size={14} /> Agregar
                </button>
              )}
            </div>

            {error && <p className="text-sm text-danger mb-3">{error}</p>}

            {isAddingAddress && (
              <div className="mb-4">
                <AddressForm
                  submitLabel="Guardar dirección"
                  onCancel={() => setIsAddingAddress(false)}
                  onSubmit={async (values) => {
                    await createAddress(values);
                    setIsAddingAddress(false);
                  }}
                />
              </div>
            )}

            {isLoadingAddresses ? (
              <p className="text-ink-500 text-sm">Cargando…</p>
            ) : addresses.length === 0 && !isAddingAddress ? (
              <div className="text-center py-8">
                <p className="text-ink-500 mb-3">No tenés direcciones guardadas</p>
                <button
                  onClick={() => setIsAddingAddress(true)}
                  className="text-forest-700 hover:underline font-semibold text-sm"
                >
                  Agregar tu primera dirección
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <AddressCard
                    key={addr.id}
                    address={addr}
                    onUpdate={updateAddress}
                    onDelete={deleteAddress}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Acciones rápidas */}
        <div>
          <div className="card p-6 md:sticky md:top-24">
            <h3 className="font-display font-bold text-forest-900 mb-4">Acciones Rápidas</h3>
            <nav className="space-y-1">
              <Link
                href="/catalog"
                className="block px-4 py-2 text-sm font-semibold text-ink-900 hover:bg-cream-100 rounded-md transition-colors"
              >
                Seguir comprando
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}

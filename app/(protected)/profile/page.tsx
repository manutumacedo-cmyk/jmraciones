/**
 * /profile — Perfil del usuario autenticado
 * Muestra información personal y direcciones guardadas
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Package, Settings, ShoppingCart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { User as DBUser } from "@/lib/types";

interface Address {
  id: number;
  label: string;
  address: string;
  city: string;
  postal_code: string;
  phone?: string;
  is_default: boolean;
}

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    setIsLoadingAddresses(true);
    try {
      const res = await fetch("/api/user/addresses");
      if (!res.ok) throw new Error("Error cargando direcciones");
      const data = await res.json();
      setAddresses(data.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error cargando direcciones"
      );
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">No estás autenticado</p>
          <Link
            href="/login"
            className="text-lime-500 hover:underline font-semibold"
          >
            Inicia sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Mi Perfil
            </h1>
            <p className="text-gray-600">Gestiona tu información personal</p>
          </div>
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-lime-500 hover:underline text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Volver al Catálogo
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Info */}
          <div className="md:col-span-2 space-y-8">
            {/* Personal Info */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Información Personal
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <p className="text-gray-900 font-mono">{user.email}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre Completo
                  </label>
                  <p className="text-gray-900">
                    {user.user_metadata?.full_name || "—"}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Miembro desde
                  </label>
                  <p className="text-gray-900">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString("es-ES")
                      : "—"}
                  </p>
                </div>

                <Link href="/account/settings">
                  <button className="mt-4 bg-lime-500 text-gray-900 font-semibold py-2 px-4 rounded-lg hover:bg-lime-600 transition-colors">
                    Editar Información
                  </button>
                </Link>
              </div>
            </div>

            {/* Addresses */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  Mis Direcciones
                </h2>
                <Link
                  href="/profile/addresses/new"
                  className="text-lime-500 hover:underline text-sm font-semibold"
                >
                  + Agregar
                </Link>
              </div>

              {isLoadingAddresses ? (
                <p className="text-gray-600">Cargando...</p>
              ) : addresses.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">
                    No tienes direcciones guardadas
                  </p>
                  <Link
                    href="/profile/addresses/new"
                    className="text-lime-500 hover:underline font-semibold"
                  >
                    Agregar tu primera dirección
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {addr.label}
                          {addr.is_default && (
                            <span className="ml-2 inline-block bg-lime-100 text-lime-800 text-xs font-bold px-2 py-1 rounded">
                              Predeterminada
                            </span>
                          )}
                        </h3>
                        <div className="flex gap-2">
                          <Link
                            href={`/profile/addresses/${addr.id}`}
                            className="text-lime-500 hover:underline text-sm"
                          >
                            Editar
                          </Link>
                          <button className="text-red-600 hover:text-red-800 text-sm">
                            Eliminar
                          </button>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm">{addr.address}</p>
                      <p className="text-gray-600 text-sm">
                        {addr.city} {addr.postal_code}
                      </p>
                      {addr.phone && (
                        <p className="text-gray-600 text-sm">{addr.phone}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Quick Links */}
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
              <h3 className="font-bold text-gray-900 mb-4">Acciones Rápidas</h3>

              <nav className="space-y-2">
                <Link
                  href="/orders"
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Package size={16} /> Mis Órdenes
                </Link>

                <Link
                  href="/account/settings"
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Settings size={16} /> Configuración
                </Link>

                <Link
                  href="/catalog"
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <ShoppingCart size={16} /> Seguir Comprando
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

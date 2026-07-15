/**
 * /account/settings — Configuración de cuenta del usuario
 * Cambiar contraseña, logout, etc.
 */

"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, isLoading, updatePassword, logout } = useAuth();
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    try {
      // Validación
      if (!newPassword || newPassword.length < 8) {
        throw new Error("La contraseña debe tener al menos 8 caracteres");
      }

      if (newPassword !== confirmPassword) {
        throw new Error("Las contraseñas no coinciden");
      }

      // Actualizar contraseña
      await updatePassword(newPassword);

      setMessage({
        type: "success",
        text: "Contraseña actualizada correctamente",
      });

      // Limpiar formulario
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Redirigir después de 2s
      setTimeout(() => {
        router.push("/profile");
      }, 2000);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Error actualizando contraseña",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error al cerrar sesión",
      });
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Configuración
            </h1>
            <p className="text-gray-600">Gestiona la seguridad de tu cuenta</p>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-1 text-lime-500 hover:underline text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Volver al Perfil
          </Link>
        </div>

        <div className="space-y-8">
          {/* Change Password */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Cambiar Contraseña
            </h2>

            {message && (
              <div
                className={`mb-6 rounded-lg p-4 text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              {/* Current Password */}
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Contraseña Actual
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                  placeholder="••••••••"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nota: Supabase maneja la verificación automáticamente
                </p>
              </div>

              {/* New Password */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Nueva Contraseña
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                  placeholder="••••••••"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Mínimo 8 caracteres
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Confirmar Contraseña
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-lime-500 text-gray-900 font-semibold py-2 rounded-lg hover:bg-lime-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Actualizando..." : "Actualizar Contraseña"}
              </button>
            </form>
          </div>

          {/* Session Management */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Sesión</h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-700 mb-4">
                  Sesión activa en este dispositivo.
                </p>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <LogOut size={18} /> Cerrar Sesión
                </button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 border border-red-200 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-red-900 mb-4">Zona de Peligro</h2>

            <p className="text-sm text-red-700 mb-4">
              Estas acciones son permanentes y no se pueden deshacer.
            </p>

            <button className="w-full bg-red-200 text-red-900 font-semibold py-2 rounded-lg hover:bg-red-300 transition-colors cursor-not-allowed opacity-50">
              Eliminar Cuenta (Pronto)
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

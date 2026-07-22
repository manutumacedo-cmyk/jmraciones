/**
 * /account/settings — Configuración de cuenta del usuario
 * Cambiar contraseña, cerrar sesión
 */

"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AccountShell } from "@/components/account/AccountShell";

export default function SettingsPage() {
  const { updatePassword, logout } = useAuth();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    try {
      if (!newPassword || newPassword.length < 8) {
        throw new Error("La contraseña debe tener al menos 8 caracteres");
      }
      if (newPassword !== confirmPassword) {
        throw new Error("Las contraseñas no coinciden");
      }

      await updatePassword(newPassword);

      setMessage({ type: "success", text: "Contraseña actualizada correctamente" });
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => router.push("/profile"), 1800);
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
    } catch {
      setMessage({ type: "error", text: "Error al cerrar sesión" });
    }
  };

  return (
    <AccountShell title="Configuración" subtitle="Seguridad y sesión de tu cuenta">
      <div className="max-w-2xl space-y-6">
        {/* Cambiar contraseña */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-forest-900 mb-6">
            Cambiar Contraseña
          </h2>

          {message && (
            <div
              className={`mb-6 rounded-md p-4 text-sm ${
                message.type === "success"
                  ? "bg-lime-100 text-forest-700 border border-lime-500/40"
                  : "bg-red-50 text-danger border border-red-200"
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-ink-900 mb-1">
                Nueva contraseña
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-base"
                placeholder="••••••••"
              />
              <p className="text-xs text-ink-500 mt-1">Mínimo 8 caracteres</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink-900 mb-1">
                Confirmar contraseña
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-base"
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-50">
              {isSubmitting ? "Actualizando…" : "Actualizar Contraseña"}
            </button>
          </form>
        </div>

        {/* Sesión */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-forest-900 mb-4">Sesión</h2>
          <p className="text-sm text-ink-500 mb-4">Sesión activa en este dispositivo.</p>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-danger text-white font-semibold py-3 rounded-md hover:opacity-90 transition-opacity"
          >
            <LogOut size={18} /> Cerrar Sesión
          </button>
        </div>
      </div>
    </AccountShell>
  );
}

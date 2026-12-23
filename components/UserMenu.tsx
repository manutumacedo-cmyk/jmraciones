/**
 * UserMenu — Dropdown de usuario autenticado en el header
 * Muestra avatar, email y opciones de perfil/logout
 */

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, Package, Settings, LogOut, LayoutDashboard, LogIn } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function UserMenu() {
  const { user, logout, isLoading, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) {
    return <div className="w-8 h-8 rounded-full bg-cream-50/20 animate-pulse" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-2 border border-cream-50 text-cream-50 px-3 sm:px-4 py-2 rounded-sm font-semibold text-sm hover:bg-cream-50 hover:text-forest-900 transition-colors"
      >
        <LogIn size={18} />
        Ingresar
      </Link>
    );
  }

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
  };

  // Obtener la inicial del email para el avatar
  const initial = user.email?.[0].toUpperCase() || "U";

  return (
    <div ref={menuRef} className="relative">
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-cream-50 hover:text-white transition-colors focus:outline-none"
        aria-label="Menú de usuario"
      >
        <div className="w-8 h-8 rounded-full bg-cream-50 text-forest-900 flex items-center justify-center font-semibold text-sm">
          {initial}
        </div>
        <span className="hidden sm:inline text-sm font-medium truncate max-w-32">
          {user.email}
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Sesión
            </p>
            <p className="text-sm font-medium text-gray-900 truncate">
              {user.email}
            </p>
          </div>

          <nav className="py-2">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User size={16} /> Mi Perfil
            </Link>

            <Link
              href="/orders"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Package size={16} /> Mis Órdenes
            </Link>

            <Link
              href="/account/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Settings size={16} /> Configuración
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-forest-900 hover:bg-cream-100 transition-colors"
              >
                <LayoutDashboard size={16} /> Panel Admin
              </Link>
            )}
          </nav>

          <div className="border-t border-gray-200 py-2">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} /> Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

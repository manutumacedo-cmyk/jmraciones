/**
 * Admin Layout — Sidebar + navbar. El item activo se resuelve por pathname.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import {
  BarChart3,
  Package,
  ShoppingBag,
  Image as ImageIcon,
  Settings,
  Send,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: BarChart3 },
  { label: "Órdenes", href: "/admin/orders", icon: Package },
  { label: "Productos", href: "/admin/products", icon: ShoppingBag },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
  { label: "Redes", href: "/admin/redes", icon: Send },
  { label: "Configuración", href: "/admin/settings", icon: Settings },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const { logout } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const currentLabel =
    NAV_ITEMS.find((item) => isActive(item.href))?.label || "Admin";

  return (
    <div className="flex h-screen bg-cream-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } fixed left-0 top-0 z-40 h-screen w-64 transform bg-forest-900 text-white transition-transform duration-base md:relative md:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-5 border-b border-forest-700">
            <div>
              <h1 className="text-lg font-semibold leading-tight">JM Raciones</h1>
              <p className="text-xs text-cream-50/70">Panel de administración</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-cream-50/80"
              aria-label="Cerrar menú"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-cream-50 text-forest-900"
                      : "text-cream-50/80 hover:bg-forest-700 hover:text-white"
                  }`}
                >
                  <item.icon size={18} aria-hidden />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="border-t border-forest-700 px-3 py-4 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-2.5 rounded-md text-sm text-cream-50/80 hover:bg-forest-700 hover:text-white transition-colors"
            >
              <ExternalLink size={18} aria-hidden />
              <span>Ver tienda</span>
            </Link>
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 px-4 py-2.5 rounded-md text-sm text-cream-50/80 hover:bg-forest-700 hover:text-white transition-colors"
            >
              <LogOut size={18} aria-hidden />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-ink-200">
          <div className="flex items-center gap-4 px-5 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-ink-500"
              aria-label="Abrir menú"
            >
              <Menu size={22} />
            </button>
            <h2 className="text-base font-semibold text-ink-900">
              {currentLabel}
            </h2>
            <p className="ml-auto text-sm text-ink-500 hidden sm:block">
              {new Date().toLocaleDateString("es-UY", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-5">{children}</main>
      </div>

      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

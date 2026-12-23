/**
 * AccountTabs — navegación persistente entre Perfil / Órdenes /
 * Configuración. Antes cada página tenía un link de "Volver a X" suelto y
 * sin relación visual entre sí; esto les da una identidad de sección propia.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, Settings } from "lucide-react";

const TABS = [
  { href: "/profile", label: "Perfil", icon: User },
  { href: "/orders", label: "Mis pedidos", icon: Package },
  { href: "/account/settings", label: "Configuración", icon: Settings },
];

export function AccountTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Navegación de la cuenta">
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/profile"
            ? pathname === "/profile"
            : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-fast ${
              isActive
                ? "bg-forest-900 text-white"
                : "bg-white text-ink-500 border border-ink-200 hover:border-forest-700 hover:text-forest-700"
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

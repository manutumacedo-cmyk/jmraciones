/**
 * AccountShell — envoltorio común para /profile, /orders y
 * /account/settings: Header + carrito de la marca (antes ausentes en estas
 * páginas, que quedaban como islas sin logo ni navegación) más el título de
 * página y las pestañas de cuenta.
 */

"use client";

import { useState, type ReactNode } from "react";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { AccountTabs } from "./AccountTabs";

interface AccountShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AccountShell({ title, subtitle, children }: AccountShellProps) {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />

      <main className="min-h-screen bg-cream-50">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest-900 mb-1">
              {title}
            </h1>
            <p className="text-ink-500 mb-6">{subtitle}</p>
            <AccountTabs />
          </div>

          {children}
        </div>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

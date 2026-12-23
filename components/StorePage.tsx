/**
 * StorePage — Encabezado, carrito y pie para las páginas que no son el
 * catálogo (cuenta, compra, términos), así toda la tienda se ve igual.
 */

"use client";

import { useState } from "react";
import { CartDrawer } from "./CartDrawer";
import { Header } from "./Header";
import { SiteFooter } from "./SiteFooter";

export function StorePage({ children }: { children: React.ReactNode }) {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />
      {children}
      <SiteFooter />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

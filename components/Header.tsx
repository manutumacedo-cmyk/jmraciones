/**
 * Header — Navegación sticky con logo, search, WhatsApp y carrito
 */

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Bone, MessageCircle, ShoppingCart, Search } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { UserMenu } from "./UserMenu";

interface HeaderProps {
  onCartClick?: () => void;
}

export function Header({ onCartClick }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const { getTotalItems } = useCart();
  const { whatsappNumber } = useSiteSettings();
  const cartCount = isMounted ? getTotalItems() : 0;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implementar búsqueda global o navegar con query params
    console.log("Búsqueda:", searchQuery);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-ink-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <div className="flex items-center gap-2">
              <Bone size={28} className="text-lime-500" />
              <span className="font-display text-2xl font-bold text-forest-900">
                JMRaciones
              </span>
            </div>
          </Link>

          {/* Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-md hidden sm:flex"
          >
            <div className="flex w-full">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base flex-1 rounded-r-none"
              />
              <button
                type="submit"
                className="bg-lime-500 text-forest-900 px-4 py-2 font-semibold rounded-r-md hover:bg-lime-600 transition-colors"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* WhatsApp Button */}
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  "Hola! Te escribo desde la página de JMRaciones 🐾, quería consultar por un producto."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 text-success hover:text-forest-700 transition-colors font-semibold text-sm"
                title="Contáctanos por WhatsApp"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            )}

            {/* Cart Button */}
            <button
              onClick={onCartClick}
              className="relative flex items-center gap-2 text-forest-700 hover:text-lime-500 transition-colors font-semibold text-sm"
              aria-label="Carrito de compras"
            >
              <ShoppingCart size={18} />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-marigold-500 text-forest-900 text-xs font-black w-6 h-6 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Menu */}
            <UserMenu />
          </div>
        </div>

        {/* Mobile search */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex sm:hidden mt-3 gap-2"
        >
          <input
            type="text"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base flex-1"
          />
          <button
            type="submit"
            className="bg-lime-500 text-forest-900 px-3 py-2 font-semibold rounded-md hover:bg-lime-600"
          >
            <Search size={18} />
          </button>
        </form>
      </div>
    </header>
  );
}

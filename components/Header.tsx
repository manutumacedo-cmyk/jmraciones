/**
 * Header — Barra fija con logo, buscador, WhatsApp y carrito
 */

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { MessageCircle, ShoppingCart, Search } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { BrandLogo } from "./BrandLogo";
import { UserMenu } from "./UserMenu";

interface HeaderProps {
  onCartClick?: () => void;
}

export function Header({ onCartClick }: HeaderProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const { getTotalItems } = useCart();
  const { whatsappNumber } = useSiteSettings();
  const cartCount = isMounted ? getTotalItems() : 0;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const term = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(term ? `/catalog?q=${encodeURIComponent(term)}` : "/catalog");
  };

  const searchForm = (className: string) => (
    <form onSubmit={handleSearchSubmit} role="search" className={className}>
      <input
        type="search"
        name="q"
        placeholder="Buscar marca o producto"
        aria-label="Buscar marca o producto"
        className="min-w-0 flex-1 px-4 py-2.5 rounded-l-sm bg-cream-50 text-ink-900 placeholder-ink-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-marigold-500"
      />
      <button
        type="submit"
        aria-label="Buscar"
        className="bg-cream-50 text-forest-900 px-4 rounded-r-sm hover:bg-white transition-colors"
      >
        <Search size={20} aria-hidden />
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 bg-forest-900 text-cream-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4 sm:gap-8">
          <Link href="/" className="flex-shrink-0" aria-label="JM Raciones, inicio">
            <BrandLogo variant="crema" className="h-12 sm:h-14" />
          </Link>

          {searchForm("hidden sm:flex flex-1 max-w-lg")}

          <div className="flex items-center gap-4 sm:gap-6 font-semibold text-sm">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                "Hola! Te escribo desde la página, quería consultar por un producto."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-2 text-cream-50 hover:text-white"
            >
              <MessageCircle size={20} aria-hidden />
              WhatsApp
            </a>

            <button
              onClick={onCartClick}
              className="relative flex items-center gap-2 p-1 hover:text-white"
              aria-label="Carrito de compras"
            >
              <ShoppingCart size={22} aria-hidden />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 left-4 bg-marigold-500 text-forest-900 text-xs font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <UserMenu />
          </div>
        </div>

        {searchForm("flex sm:hidden mt-3")}
      </div>
    </header>
  );
}

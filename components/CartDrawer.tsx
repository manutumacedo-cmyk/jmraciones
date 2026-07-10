/**
 * CartDrawer — Sidebar del carrito con items, qty control y checkout
 * Se anima desde la derecha cuando se abre
 */

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { seedProductVariants, seedProducts } from "@/lib/seed-products";
import { WhatsAppCheckout } from "./WhatsAppCheckout";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const {
    items,
    removeItem,
    updateQuantity,
    getTotal,
    getTotalItems,
  } = useCart();

  const [isMounted, setIsMounted] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isMounted) return null;

  const cartItems = items.map((item) => {
    const variant = seedProductVariants.find((v) => v.id === item.variant_id);
    const product = variant
      ? seedProducts.find((p) => p.id === variant.product_id)
      : null;

    return {
      ...item,
      variant,
      product,
    };
  });

  const totalItems = getTotalItems();
  const totalPrice = getTotal();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-base"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-drawer transition-transform duration-base z-50 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-ink-200 sticky top-0 bg-white z-10">
          <h2 className="font-display text-2xl font-bold text-forest-900">
            Carrito
          </h2>
          <button
            onClick={onClose}
            className="text-2xl text-ink-500 hover:text-ink-900 transition-colors"
            aria-label="Cerrar carrito"
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-8 text-ink-500">
              <p className="text-lg mb-4">🛒</p>
              <p className="font-semibold mb-4">Tu carrito está vacío</p>
              <Link
                href="/catalog"
                onClick={onClose}
                className="text-lime-500 hover:text-lime-600 font-semibold"
              >
                Seguir comprando
              </Link>
            </div>
          ) : (
            cartItems.map(({ variant_id, quantity, price, variant, product }) => (
              <div
                key={variant_id}
                className="card p-4 bg-cream-50 rounded-lg border border-ink-200"
              >
                <div className="flex gap-3 mb-3">
                  {/* Imagen pequeña */}
                  <div className="w-16 h-16 bg-lime-100 rounded flex items-center justify-center text-2xl flex-shrink-0">
                    {product?.image_url}
                  </div>

                  {/* Detalles */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-sm font-semibold text-forest-900 line-clamp-2">
                      {product?.name}
                    </h4>
                    <p className="text-xs text-ink-500 mt-1">
                      {variant?.name}
                    </p>
                    <p className="font-mono font-bold text-lime-500 text-sm mt-1">
                      ${price.toLocaleString()}
                    </p>
                  </div>

                  {/* Botón eliminar */}
                  <button
                    onClick={() => removeItem(variant_id)}
                    className="text-danger hover:text-danger/80 text-lg flex-shrink-0 transition-colors"
                    aria-label="Eliminar del carrito"
                  >
                    🗑️
                  </button>
                </div>

                {/* Qty control */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(variant_id, quantity - 1)}
                    className="w-6 h-6 flex items-center justify-center bg-ink-200 text-ink-900 rounded hover:bg-ink-300 transition-colors text-sm font-bold"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      updateQuantity(variant_id, parseInt(e.target.value) || 1)
                    }
                    className="input-base w-12 text-center py-1 text-sm"
                  />
                  <button
                    onClick={() => updateQuantity(variant_id, quantity + 1)}
                    className="w-6 h-6 flex items-center justify-center bg-ink-200 text-ink-900 rounded hover:bg-ink-300 transition-colors text-sm font-bold"
                  >
                    +
                  </button>
                  <span className="text-sm text-ink-500 ml-auto">
                    ${(price * quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-ink-200 p-4 space-y-3 sticky bottom-0 bg-white">
            {/* Total */}
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-ink-900">Subtotal:</span>
              <span className="font-mono text-xl font-bold text-lime-500">
                ${totalPrice.toLocaleString()}
              </span>
            </div>

            <div className="text-xs text-ink-500 text-center">
              {totalItems} {totalItems === 1 ? "producto" : "productos"}
            </div>

            {/* Checkout Buttons */}
            <button
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="btn-primary w-full"
            >
              💬 Continuar a WhatsApp
            </button>

            <Link href="/checkout/mercadopago" onClick={onClose}>
              <button className="btn-secondary w-full">
                💳 Pagar con MercadoPago
              </button>
            </Link>

            <button
              onClick={onClose}
              className="btn-tertiary w-full"
            >
              Seguir comprando
            </button>

            {/* WhatsApp Checkout Modal */}
            <WhatsAppCheckout
              isOpen={isWhatsAppModalOpen}
              onClose={() => {
                setIsWhatsAppModalOpen(false);
                onClose(); // Cerrar el drawer también
              }}
              items={items}
              total={totalPrice}
            />
          </div>
        )}
      </div>
    </>
  );
}

/**
 * CartDrawer — Sidebar del carrito con items, qty control y checkout
 * Se anima desde la derecha cuando se abre
 */

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X, ShoppingCart, Trash2, MessageCircle } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useProductLookup } from "@/hooks/useProductLookup";
import { formatCurrency } from "@/lib/utils";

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
  const { getVariant } = useProductLookup();

  const [isMounted, setIsMounted] = useState(false);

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
    const found = getVariant(item.variant_id);

    return {
      ...item,
      variant: found?.variant,
      product: found?.product,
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
            className="text-ink-500 hover:text-ink-900 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-8 text-ink-500">
              <ShoppingCart size={32} className="mx-auto mb-4" />
              <p className="font-semibold mb-4">Tu carrito está vacío</p>
              <Link
                href="/catalog"
                onClick={onClose}
                className="text-forest-900 hover:text-forest-700 font-semibold"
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
                  <div className="w-16 h-16 bg-cream-100 rounded overflow-hidden flex-shrink-0">
                    {product?.image_url &&
                      (product.media_type === "video" ? (
                        <video
                          src={product.image_url}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      ))}
                  </div>

                  {/* Detalles */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-sm font-semibold text-forest-900 line-clamp-2">
                      {product?.name}
                    </h4>
                    <p className="text-xs text-ink-500 mt-1">
                      {variant?.name}
                    </p>
                    <p className="tabular-nums font-bold text-forest-900 text-sm mt-1">
                      {formatCurrency(price)}
                    </p>
                  </div>

                  {/* Botón eliminar */}
                  <button
                    onClick={() => removeItem(variant_id)}
                    className="text-danger hover:text-danger/80 flex-shrink-0 transition-colors"
                    aria-label="Eliminar del carrito"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {/* Qty control */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(variant_id, quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center bg-ink-200 text-ink-900 rounded hover:bg-ink-300 transition-colors text-sm font-bold"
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
                    className="w-12 h-8 text-center text-sm font-semibold border border-ink-200 rounded-sm bg-white"
                  />
                  <button
                    onClick={() => updateQuantity(variant_id, quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-ink-200 text-ink-900 rounded hover:bg-ink-300 transition-colors text-sm font-bold"
                  >
                    +
                  </button>
                  <span className="text-sm text-ink-500 ml-auto">
                    {formatCurrency(price * quantity)}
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
              <span className="tabular-nums text-xl font-bold text-forest-900">
                {formatCurrency(totalPrice)}
              </span>
            </div>

            <div className="text-xs text-ink-500 text-center">
              {totalItems} {totalItems === 1 ? "producto" : "productos"}
            </div>

            {/* Checkout Buttons */}
            <Link href="/checkout" onClick={onClose}>
              <button className="btn-primary w-full flex items-center justify-center gap-2">
                <MessageCircle size={18} /> Continuar a Checkout
              </button>
            </Link>

            <button
              onClick={onClose}
              className="btn-tertiary w-full"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </div>
    </>
  );
}

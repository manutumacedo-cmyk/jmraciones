/**
 * useCart hook — Zustand store para carrito de compras
 * Persiste en localStorage
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, ProductVariant } from "@/lib/types";

interface CartState {
  items: CartItem[];
  addItem: (variantId: number, quantity: number, price: number) => void;
  removeItem: (variantId: number) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  clear: () => void;
  getTotal: () => number;
  getTotalItems: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (variantId: number, quantity: number, price: number) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.variant_id === variantId
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.variant_id === variantId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            items: [...state.items, { variant_id: variantId, quantity, price }],
          };
        });
      },

      removeItem: (variantId: number) => {
        set((state) => ({
          items: state.items.filter((item) => item.variant_id !== variantId),
        }));
      },

      updateQuantity: (variantId: number, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.variant_id === variantId ? { ...item, quantity } : item
          ),
        }));
      },

      clear: () => {
        set({ items: [] });
      },

      getTotal: () => {
        return get().items.reduce((total, item) => {
          return total + item.price * item.quantity;
        }, 0);
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: "jmraciones-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

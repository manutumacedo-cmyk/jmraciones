/**
 * OrderSummary — resumen del carrito, totales y botón de confirmar orden.
 */

import { formatCurrency } from "@/lib/utils";
import type { Product, ProductVariant, CartItem } from "@/lib/types";

interface CartLine extends CartItem {
  variant?: ProductVariant;
  product?: Product;
}

interface OrderSummaryProps {
  items: CartLine[];
  total: number;
  isSubmitting: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
}

export function OrderSummary({ items, total, isSubmitting, canSubmit, onSubmit }: OrderSummaryProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Tu pedido</h2>

      <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
        {items.map((item) => (
          <div key={item.variant_id} className="flex justify-between text-sm">
            <div>
              <p className="font-medium text-gray-900">{item.product?.name}</p>
              <p className="text-xs text-gray-500">{item.variant?.name}</p>
              <p className="text-xs text-gray-500">
                {item.quantity}x {formatCurrency(item.price)}
              </p>
            </div>
            <p className="font-semibold text-gray-900">
              {formatCurrency(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-2 mb-6">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal:</span>
          <span>{formatCurrency(total)}</span>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>Envío:</span>
          <span>A coordinar</span>
        </div>

        <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
          <span>Total sin envío:</span>
          <span className="text-forest-900">{formatCurrency(total)}</span>
        </div>

        <p className="text-xs text-gray-500">Al confirmar te decimos el costo de envío a tu zona.</p>
      </div>

      <button
        onClick={onSubmit}
        disabled={isSubmitting || !canSubmit}
        className="w-full bg-forest-900 text-cream-50 font-semibold py-3 rounded-lg hover:bg-forest-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Procesando..." : "Confirmar pedido"}
      </button>

      <p className="text-xs text-gray-500 text-center mt-4">
        Al confirmar aceptás los{" "}
        <a href="/terms" target="_blank" className="underline">
          términos y condiciones
        </a>
      </p>
    </div>
  );
}

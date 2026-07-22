/**
 * CancelOrderButton — acción directa para anular una orden, con
 * confirmación inline (sin window.confirm) en dos toques. Se usa tanto en
 * la tabla/tarjetas de órdenes como en el detalle.
 */

"use client";

import { useState } from "react";
import { Ban, Check, X } from "lucide-react";
import type { OrderStatus } from "@/lib/types";

const NON_CANCELABLE: OrderStatus[] = ["cancelled", "delivered"];

interface CancelOrderButtonProps {
  status: OrderStatus;
  onCancel: () => Promise<void>;
  size?: "sm" | "md";
}

export function CancelOrderButton({ status, onCancel, size = "sm" }: CancelOrderButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (NON_CANCELABLE.includes(status)) return null;

  const padding = size === "sm" ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-sm";

  async function handleConfirm() {
    setIsCancelling(true);
    setError(null);
    try {
      await onCancel();
      setConfirming(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo anular la orden");
    } finally {
      setIsCancelling(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-semibold text-red-700">¿Anular orden?</span>
        <button
          onClick={handleConfirm}
          disabled={isCancelling}
          className="p-1.5 rounded-md bg-red-600 text-white disabled:opacity-50"
          aria-label="Confirmar anulación"
        >
          <Check size={14} />
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isCancelling}
          className="p-1.5 rounded-md bg-gray-200 text-gray-700"
          aria-label="Cancelar"
        >
          <X size={14} />
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className={`flex items-center gap-1.5 ${padding} rounded-md font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors`}
    >
      <Ban size={14} /> Anular
    </button>
  );
}

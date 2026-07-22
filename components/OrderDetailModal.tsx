/**
 * Order Detail Modal — Detalle completo de una orden
 */

"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { CancelOrderButton } from "./admin/CancelOrderButton";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

interface OrderDetailItem {
  quantity: number;
  unit_price: number;
  total: number;
  product_variants: {
    name: string;
    sku: string;
    products: {
      name: string;
      slug: string;
      image_url: string | null;
    };
  };
}

interface OrderDetailHistoryEntry {
  id: number;
  old_status: string | null;
  new_status: string;
  changed_at: string;
  users: {
    full_name: string | null;
    email: string;
  } | null;
}

interface OrderDetailModalProps {
  order: {
    id: number;
    order_code: string;
    status: OrderStatus;
    total: number;
    subtotal: number;
    discount_applied: number;
    payment_method?: string;
    whatsapp_confirmed: boolean;
    shipping_address?: string;
    created_at: string;
    updated_at: string;
    users: {
      full_name: string | null;
      email: string;
      phone: string | null;
    } | null;
  };
  items: OrderDetailItem[];
  history: OrderDetailHistoryEntry[];
  onStatusChange?: (newStatus: OrderStatus, reason: string) => Promise<void>;
  isUpdating?: boolean;
}

export function OrderDetailModal({
  order,
  items,
  history,
  onStatusChange,
  isUpdating,
}: OrderDetailModalProps) {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order.status);
  const [changeReason, setChangeReason] = useState("");

  const statuses: OrderStatus[] = [
    "pending_payment",
    "confirmed",
    "paid",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const handleStatusChange = async () => {
    if (onStatusChange && selectedStatus !== order.status) {
      await onStatusChange(selectedStatus, changeReason);
      setShowStatusModal(false);
      setChangeReason("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {order.order_code}
            </h2>
            <p className="text-gray-600 text-sm">
              {new Date(order.created_at).toLocaleString("es-UY")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-600 text-sm mb-2">Estado Actual</p>
            <StatusBadge status={order.status} />
            <div className="mt-3 flex flex-col sm:flex-row items-end sm:items-center gap-2">
              {onStatusChange && (
                <CancelOrderButton
                  status={order.status}
                  size="md"
                  onCancel={() => onStatusChange("cancelled", "Anulada desde el detalle de la orden")}
                />
              )}
              <button
                onClick={() => setShowStatusModal(true)}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={isUpdating}
              >
                Cambiar Estado
              </button>
            </div>
          </div>
        </div>

        {/* Datos del cliente */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
          <div>
            <p className="text-xs text-gray-600 uppercase font-semibold mb-2">
              Cliente
            </p>
            <p className="font-medium text-gray-900">
              {order.users?.full_name || "Sin nombre"}
            </p>
            <p className="text-sm text-gray-600">{order.users?.email}</p>
            {order.users?.phone && (
              <p className="text-sm text-gray-600">{order.users.phone}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-gray-600 uppercase font-semibold mb-2">
              Método de Pago
            </p>
            <p className="font-medium text-gray-900">
              {order.payment_method === "mercadopago"
                ? "MercadoPago"
                : "WhatsApp"}
            </p>
            {order.whatsapp_confirmed && (
              <p className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <CheckCircle2 size={14} /> Confirmado
              </p>
            )}
          </div>
          <div>
            <p className="text-xs text-gray-600 uppercase font-semibold mb-2">
              Dirección de Envío
            </p>
            <p className="font-medium text-gray-900 text-sm">
              {order.shipping_address || "No especificada"}
            </p>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Items</h3>
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-start py-4 border-b border-gray-100 last:border-b-0">
              <div className="flex-1">
                <p className="font-medium text-gray-900">
                  {item.product_variants.products.name}
                </p>
                <p className="text-sm text-gray-600">
                  {item.product_variants.name}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  SKU: {item.product_variants.sku}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  {item.quantity} x {formatCurrency(item.unit_price)}
                </p>
                <p className="font-medium text-gray-900">
                  {formatCurrency(item.total)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Totales */}
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal:</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discount_applied > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Descuento:</span>
              <span>-{formatCurrency(order.discount_applied)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
            <span>Total:</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Historial */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Historial de Cambios
        </h3>
        <div className="space-y-3">
          {history.length === 0 ? (
            <p className="text-gray-600 text-sm">Sin cambios registrados</p>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className="flex justify-between text-sm py-2 border-b border-gray-100 last:border-b-0"
              >
                <div>
                  <span className="font-medium text-gray-900">
                    {entry.old_status} → {entry.new_status}
                  </span>
                  <p className="text-xs text-gray-600">
                    Por {entry.users?.full_name || entry.users?.email || "Sistema"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600">
                    {new Date(entry.changed_at).toLocaleString("es-UY")}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de cambio de estado */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Cambiar Estado
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nuevo Estado
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status === "pending_payment"
                        ? "Pendiente Pago"
                        : status === "confirmed"
                          ? "Confirmada"
                          : status === "paid"
                            ? "Pagada"
                            : status === "shipped"
                              ? "Enviada"
                              : status === "delivered"
                                ? "Entregada"
                                : "Cancelada"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Razón (opcional)
                </label>
                <textarea
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Describe por qué cambias el estado..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowStatusModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isUpdating}
              >
                Cancelar
              </button>
              <button
                onClick={handleStatusChange}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={isUpdating || selectedStatus === order.status}
              >
                {isUpdating ? "Actualizando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

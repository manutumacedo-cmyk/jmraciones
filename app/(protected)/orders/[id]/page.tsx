/**
 * /orders/[id] — Detalle de una orden propia (solo lectura)
 */

"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

interface OrderDetailItem {
  id: number;
  quantity: number;
  unit_price: number;
  total: number;
  variant: {
    name: string;
    sku: string;
    product?: { name: string; slug: string; image_url: string | null } | null;
  } | null;
}

interface OrderDetail {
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
  items: OrderDetailItem[];
  history: { id: number; old_status: string | null; new_status: string; changed_at: string }[];
}

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  confirmed: "Confirmada",
  paid: "Pagada",
  shipped: "Enviada",
  delivered: "Entregada",
  cancelled: "Cancelada",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/user/orders/${id}`);
        if (!res.ok) throw new Error("No pudimos encontrar esta orden");
        const data = await res.json();
        setOrder(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "No pudimos encontrar esta orden");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id]);

  return (
    <AccountShell title="Detalle de Orden" subtitle="Seguimiento de tu pedido">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline mb-6"
      >
        <ArrowLeft size={14} /> Volver a Mis Órdenes
      </Link>

      {isLoading ? (
        <p className="text-ink-500 text-center py-12">Cargando orden…</p>
      ) : error || !order ? (
        <div className="card p-12 text-center">
          <p className="text-danger mb-4">{error || "No pudimos encontrar esta orden"}</p>
          <Link href="/orders" className="btn-primary inline-block">
            Volver a Mis Órdenes
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Encabezado */}
          <div className="card p-6">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-forest-900">
                  {order.order_code}
                </h2>
                <p className="text-ink-500 text-sm">
                  {new Date(order.created_at).toLocaleString("es-UY")}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 mt-6 border-t border-ink-200">
              <div>
                <p className="text-xs text-ink-500 uppercase tracking-wider font-semibold mb-1">
                  Método de pago
                </p>
                <p className="text-ink-900 font-medium">
                  {order.payment_method === "whatsapp" ? "WhatsApp" : "Transferencia bancaria"}
                </p>
                {order.whatsapp_confirmed && (
                  <p className="flex items-center gap-1 text-xs text-success mt-1">
                    <CheckCircle2 size={14} /> Confirmado
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-ink-500 uppercase tracking-wider font-semibold mb-1">
                  Dirección de envío
                </p>
                <p className="text-ink-900 font-medium">
                  {order.shipping_address || "No especificada"}
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold text-forest-900 mb-4">Productos</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-start py-4 border-b border-ink-200 last:border-b-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-ink-900">
                      {item.variant?.product?.name || "Producto"}
                    </p>
                    <p className="text-sm text-ink-500">{item.variant?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-ink-500">
                      {item.quantity} x {formatCurrency(item.unit_price)}
                    </p>
                    <p className="font-medium text-ink-900">{formatCurrency(item.total)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-ink-200 space-y-2">
              <div className="flex justify-between text-ink-500 text-sm">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount_applied > 0 && (
                <div className="flex justify-between text-success text-sm">
                  <span>Descuento</span>
                  <span>-{formatCurrency(order.discount_applied)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-forest-900 pt-2 border-t border-ink-200">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Historial */}
          {order.history.length > 0 && (
            <div className="card p-6">
              <h3 className="font-display text-lg font-bold text-forest-900 mb-4">
                Historial
              </h3>
              <div className="space-y-3">
                {order.history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between text-sm py-2 border-b border-ink-200 last:border-b-0"
                  >
                    <span className="font-medium text-ink-900">
                      {STATUS_LABEL[entry.new_status] || entry.new_status}
                    </span>
                    <span className="text-ink-500">
                      {new Date(entry.changed_at).toLocaleString("es-UY")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AccountShell>
  );
}

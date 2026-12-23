/**
 * /orders — Historial de órdenes del usuario
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { Order, OrderItem } from "@/lib/types";

interface OrderWithItems extends Order {
  items: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/user/orders");
        if (!res.ok) throw new Error("Error cargando órdenes");
        const data = await res.json();
        setOrders(data.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error cargando órdenes");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return (
    <AccountShell title="Mis pedidos" subtitle="Historial de compras y estado de cada pedido">
      {isLoading ? (
        <p className="text-ink-500 text-center py-12">Cargando órdenes…</p>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center">
          <Package size={48} className="mx-auto mb-4 text-forest-900" />
          <h2 className="font-display text-2xl font-bold text-forest-900 mb-2">
            Sin órdenes aún
          </h2>
          <p className="text-ink-500 mb-6">
            No tenés órdenes registradas. ¡Empezá a comprar!
          </p>
          <Link href="/catalog" className="btn-primary inline-block">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="card p-6 block hover:shadow-card-hover transition-all"
            >
              <div className="flex justify-between items-start mb-4 gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-lg font-bold text-forest-900">
                    Pedido {order.order_code}
                  </h3>
                  <p className="text-sm text-ink-500">
                    {new Date(order.created_at).toLocaleDateString("es-UY", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="flex gap-8 flex-wrap">
                <div>
                  <p className="text-xs text-ink-500 uppercase tracking-wider">Total</p>
                  <p className="text-2xl font-bold text-forest-700">
                    {formatCurrency(order.total)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-500 uppercase tracking-wider">
                    Método de pago
                  </p>
                  <p className="text-ink-900 font-semibold">
                    {order.payment_method === "whatsapp" ? "WhatsApp" : "Transferencia"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-500 uppercase tracking-wider">Productos</p>
                  <p className="text-ink-900 font-semibold">
                    {order.items?.length || 0} artículo{order.items?.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4 text-danger text-sm">
          {error}
        </div>
      )}
    </AccountShell>
  );
}

/**
 * /orders — Historial de órdenes del usuario
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import type { Order, OrderItem } from "@/lib/types";

interface OrderWithItems extends Order {
  items: OrderItem[];
}

export default function OrdersPage() {
  const { user, isLoading } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch("/api/user/orders");
      if (!res.ok) throw new Error("Error cargando órdenes");
      const data = await res.json();
      setOrders(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando órdenes");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending_payment: "Pendiente de Pago",
      confirmed: "Confirmada",
      paid: "Pagada",
      shipped: "Enviada",
      delivered: "Entregada",
      cancelled: "Cancelada",
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending_payment: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      paid: "bg-green-100 text-green-800",
      shipped: "bg-purple-100 text-purple-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">No estás autenticado</p>
          <Link
            href="/login"
            className="text-lime-500 hover:underline font-semibold"
          >
            Inicia sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Mis Órdenes
            </h1>
            <p className="text-gray-600">Historial de compras y estado</p>
          </div>
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-lime-500 hover:underline text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Volver al Catálogo
          </Link>
        </div>

        {isLoadingOrders ? (
          <div className="text-center py-12">
            <p>Cargando órdenes...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <Package size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Sin órdenes aún
            </h2>
            <p className="text-gray-600 mb-6">
              No tienes órdenes registradas. ¡Comienza a comprar!
            </p>
            <Link href="/catalog">
              <button className="bg-lime-500 text-gray-900 font-semibold py-2 px-6 rounded-lg hover:bg-lime-600 transition-colors">
                Ir al Catálogo
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Order Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Orden {order.order_code}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString(
                          "es-ES",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-8">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">
                        Total
                      </p>
                      <p className="text-2xl font-bold text-lime-500">
                        {formatCurrency(order.total)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">
                        Método de Pago
                      </p>
                      <p className="text-gray-900 font-semibold">
                        {order.payment_method === "whatsapp"
                          ? "WhatsApp"
                          : "MercadoPago"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">
                        Productos
                      </p>
                      <p className="text-gray-900 font-semibold">
                        {order.items?.length || 0} artículos
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                {order.items && order.items.length > 0 && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center text-sm"
                        >
                          <div>
                            <p className="font-medium text-gray-900">
                              {item.variant?.product?.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.variant?.name}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-gray-900 font-medium">
                              {item.quantity}x {formatCurrency(item.unit_price)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatCurrency(item.total)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                  <Link href={`/orders/${order.id}`}>
                    <button className="text-lime-500 hover:underline font-semibold text-sm">
                      Ver Detalles
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}

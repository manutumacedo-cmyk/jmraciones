/**
 * Orders Table — Listado de órdenes. Tabla en desktop, tarjetas apiladas
 * (con más aire entre elementos) en mobile.
 */

"use client";

import Link from "next/link";
import { StatusBadge } from "./StatusBadge";
import { CancelOrderButton } from "./admin/CancelOrderButton";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

interface OrderRow {
  id: number;
  order_code: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  users: {
    full_name: string | null;
    email: string;
  } | null;
}

interface OrdersTableProps {
  orders: OrderRow[];
  isLoading?: boolean;
  onCancelOrder?: (orderId: number) => Promise<void>;
}

export function OrdersTable({ orders, isLoading, onCancelOrder }: OrdersTableProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-600">Cargando órdenes...</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-600">No hay órdenes</p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile: tarjetas apiladas, compactas para ver más de un vistazo */}
      <div className="space-y-2 md:hidden">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">{order.order_code}</p>
                <p className="text-xs text-gray-500 truncate">
                  {order.users?.full_name || order.users?.email || "Sin nombre"}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="flex items-center justify-between mt-2">
              <div>
                <p className="font-bold text-gray-900">{formatCurrency(order.total)}</p>
                <p className="text-[11px] text-gray-500">
                  {new Date(order.created_at).toLocaleDateString("es-UY")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
                >
                  Ver
                </Link>
                {onCancelOrder && (
                  <CancelOrderButton
                    status={order.status}
                    onCancel={() => onCancelOrder(order.id)}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop / tablet: tabla */}
      <div className="hidden md:block bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Código
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {order.order_code}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div>{order.users?.full_name || "Sin nombre"}</div>
                    <div className="text-xs text-gray-500">{order.users?.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleDateString("es-UY")}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Ver
                      </Link>
                      {onCancelOrder && (
                        <CancelOrderButton
                          status={order.status}
                          onCancel={() => onCancelOrder(order.id)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

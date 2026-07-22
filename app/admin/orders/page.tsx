/**
 * /admin/orders — Listado de órdenes con filtros
 */

"use client";

import { useEffect, useState } from "react";
import { OrdersTable } from "@/components/OrdersTable";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";

export default function AdminOrdersPage() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);

  const limit = 20;
  const offset = (page - 1) * limit;

  useEffect(() => {
    if (tokenLoading || !token) return;

    async function loadOrders() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.append("status", statusFilter);
        if (fromDate) params.append("from_date", fromDate);
        if (toDate) params.append("to_date", toDate);
        params.append("limit", limit.toString());
        params.append("offset", offset.toString());

        const response = await fetch(`/api/admin/orders?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load orders");
        }

        const data = await response.json();
        setOrders(data.data || []);
        setTotalCount(data.count);
      } catch (error) {
        console.error("Failed to load orders:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadOrders();
  }, [token, tokenLoading, statusFilter, fromDate, toDate, page, offset]);

  const totalPages = Math.ceil(totalCount / limit);

  async function handleCancelOrder(orderId: number) {
    const response = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        new_status: "cancelled",
        reason: "Anulada desde el listado de órdenes",
      }),
    });

    if (!response.ok) {
      throw new Error("No se pudo anular la orden");
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o))
    );
  }

  const handleReset = () => {
    setStatusFilter("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Órdenes</h1>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="pending_payment">Pendiente Pago</option>
              <option value="confirmed">Confirmada</option>
              <option value="paid">Pagada</option>
              <option value="shipped">Enviada</option>
              <option value="delivered">Entregada</option>
              <option value="cancelled">Cancelada</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Desde
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hasta
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleReset}
              className="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600">
          Total: {totalCount} órdenes
        </p>
      </div>

      {/* Tabla */}
      <OrdersTable orders={orders} isLoading={isLoading} onCancelOrder={handleCancelOrder} />

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            Anterior
          </button>

          <span className="text-gray-600">
            Página {page} de {totalPages}
          </span>

          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * /admin/orders/[id] — Detalle de orden + cambio de estado
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import type { OrderStatus } from "@/lib/types";

interface OrderDetailPageProps {
  params: {
    id: string;
  };
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const router = useRouter();
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tokenLoading) return;

    if (!token) {
      router.push("/auth/login");
      return;
    }

    async function loadOrderDetail() {
      try {
        const response = await fetch(`/api/admin/orders/${params.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to load order");
        }

        const data = await response.json();
        setOrder(data.order);
        setItems(data.items || []);
        setHistory(data.history || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    }

    loadOrderDetail();
  }, [params.id, token, tokenLoading, router]);

  const handleStatusChange = async (newStatus: OrderStatus, reason: string) => {
    if (!token) {
      setError("Not authenticated");
      return;
    }

    setIsUpdating(true);
    try {
      const response = await fetch(
        `/api/admin/orders/${params.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            new_status: newStatus,
            reason: reason || undefined,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      // Recarga el detalle
      const reloadResponse = await fetch(`/api/admin/orders/${params.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await reloadResponse.json();
      setOrder(data.order);
      setHistory(data.history || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (tokenLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Cargando orden...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-600 mb-4">{error || "No se encontró la orden"}</div>
          <button
            onClick={() => router.push("/admin/orders")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Volver a Órdenes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          Detalle de Orden
        </h1>
        <button
          onClick={() => router.push("/admin/orders")}
          className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Volver
        </button>
      </div>

      <OrderDetailModal
        order={order}
        items={items}
        history={history}
        onStatusChange={handleStatusChange}
        isUpdating={isUpdating}
      />
    </div>
  );
}

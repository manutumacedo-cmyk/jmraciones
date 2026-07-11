/**
 * /admin — Dashboard principal
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminStats } from "@/components/AdminStats";
import { OrdersTable } from "@/components/OrdersTable";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";

export default function AdminDashboard() {
  const router = useRouter();
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (tokenLoading) return;

    if (!token) {
      router.push("/auth/login");
      return;
    }

    async function loadData() {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          fetch("/api/admin/statistics", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch("/api/admin/orders?limit=10", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (!statsRes.ok || !ordersRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();

        setStats(statsData.data);
        setRecentOrders(ordersData.data || []);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [token, tokenLoading, router]);

  if (tokenLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-600">Cargando...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats */}
      <AdminStats {...stats} />

      {/* Últimas órdenes */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Últimas Órdenes
        </h2>
        <OrdersTable orders={recentOrders} isLoading={isLoading} />
      </div>
    </div>
  );
}

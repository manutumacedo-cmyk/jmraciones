/**
 * /admin — Dashboard principal
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  PiggyBank,
  Package,
  Receipt,
  AlertCircle,
} from "lucide-react";
import { StatCard } from "@/components/admin/dashboard/StatCard";
import { RevenueChart } from "@/components/admin/dashboard/RevenueChart";
import { StatusBreakdown } from "@/components/admin/dashboard/StatusBreakdown";
import { TopProductsTable } from "@/components/admin/dashboard/TopProductsTable";
import { OrdersTable } from "@/components/OrdersTable";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { formatCurrency } from "@/lib/utils";
import type { AdminStatistics } from "@/lib/admin-utils/statistics";

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="bg-card rounded-md shadow-card border border-ink-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-ink-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function AdminDashboard() {
  const { token, isLoading: tokenLoading } = useAdminAuth();
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (tokenLoading || !token) return;

    async function loadData() {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [statsRes, ordersRes] = await Promise.all([
          fetch("/api/admin/statistics", { headers }),
          fetch("/api/admin/orders?limit=8", { headers }),
        ]);

        if (!statsRes.ok || !ordersRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();

        setStats(statsData.data);
        setRecentOrders(ordersData.data || []);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [token, tokenLoading]);

  if (tokenLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-ink-500">Cargando dashboard...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2">
        <AlertCircle className="text-danger" size={28} aria-hidden />
        <p className="text-ink-900 font-medium">
          No se pudieron cargar las estadísticas
        </p>
        <p className="text-sm text-ink-500">
          Recargá la página o revisá la conexión.
        </p>
      </div>
    );
  }

  const deltaLabel = "vs 30 días previos";
  const pendingTotal = stats.pendingOrders + stats.confirmedOrders;

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">
          Resumen de los últimos {stats.periodDays} días
        </p>
      </div>

      {/* Aviso de órdenes que esperan acción del dueño */}
      {pendingTotal > 0 && (
        <Link
          href="/admin/orders"
          className="flex items-center gap-3 bg-lime-100 border border-lime-500/40 rounded-md px-4 py-3 hover:bg-lime-100/70 transition-colors"
        >
          <AlertCircle size={18} className="text-forest-700 shrink-0" aria-hidden />
          <p className="text-sm text-forest-900">
            <span className="font-semibold">
              {pendingTotal} {pendingTotal === 1 ? "orden espera" : "órdenes esperan"} tu acción
            </span>
            {" — "}
            {stats.pendingOrders} pendientes de pago, {stats.confirmedOrders}{" "}
            confirmadas sin cobrar. Ver órdenes →
          </p>
        </Link>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Ingresos"
          value={formatCurrency(stats.revenue.current)}
          icon={DollarSign}
          delta={stats.revenue}
          deltaLabel={deltaLabel}
        />
        <StatCard
          label="Ganancia"
          value={formatCurrency(stats.profit.current)}
          icon={PiggyBank}
          note={
            stats.profit.itemsMissingCost > 0
              ? `${stats.profit.itemsMissingCost} ${
                  stats.profit.itemsMissingCost === 1
                    ? "venta no incluida"
                    : "ventas no incluidas"
                } (falta precio de compra)`
              : undefined
          }
        />
        <StatCard
          label="Órdenes"
          value={String(stats.orders.current)}
          icon={Package}
          delta={stats.orders}
          deltaLabel={deltaLabel}
        />
        <StatCard
          label="Ticket promedio"
          value={formatCurrency(stats.avgOrderValue)}
          icon={Receipt}
        />
      </div>

      {/* Gráfico + desglose por estado */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          <Card title="Ingresos por día">
            <RevenueChart data={stats.dailyRevenue} />
          </Card>
        </div>
        <Card title="Órdenes por estado">
          <StatusBreakdown breakdown={stats.statusBreakdown} />
        </Card>
      </div>

      {/* Top productos + últimas órdenes */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card title="Productos más vendidos">
          <TopProductsTable products={stats.topProducts} />
        </Card>
        <div className="xl:col-span-2">
          <Card
            title="Últimas órdenes"
            action={
              <Link
                href="/admin/orders"
                className="text-sm font-medium text-forest-700 hover:text-forest-900"
              >
                Ver todas →
              </Link>
            }
          >
            <OrdersTable orders={recentOrders} isLoading={false} />
          </Card>
        </div>
      </div>
    </div>
  );
}

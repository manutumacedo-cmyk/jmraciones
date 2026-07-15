/**
 * Admin Stats — Dashboard cards
 */

import { formatCurrency } from "@/lib/utils";

interface AdminStatsProps {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
}

export function AdminStats({
  totalRevenue,
  totalOrders,
  pendingOrders,
  confirmedOrders,
}: AdminStatsProps) {
  const statCards = [
    {
      label: "Ingresos (30 días)",
      value: formatCurrency(totalRevenue),
      color: "bg-green-500",
    },
    {
      label: "Órdenes Totales",
      value: totalOrders,
      color: "bg-blue-500",
    },
    {
      label: "Pendientes Pago",
      value: pendingOrders,
      color: "bg-orange-500",
    },
    {
      label: "Confirmadas",
      value: confirmedOrders,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-lg shadow-sm p-6 border border-gray-200"
        >
          <p className="text-sm text-gray-600 mb-2">{card.label}</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-900">
              {card.value}
            </h3>
            <div className={`w-12 h-12 rounded-lg ${card.color} opacity-10`} />
          </div>
        </div>
      ))}
    </div>
  );
}

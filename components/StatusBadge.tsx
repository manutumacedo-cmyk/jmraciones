/**
 * Status Badge — Color-coded order status
 */

import type { OrderStatus } from "@/lib/types";

export const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  pending_payment: {
    label: "Pendiente Pago",
    color: "text-orange-700",
    bg: "bg-orange-100",
  },
  confirmed: {
    label: "Confirmada",
    color: "text-blue-700",
    bg: "bg-blue-100",
  },
  paid: {
    label: "Pagada",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  shipped: {
    label: "Enviada",
    color: "text-purple-700",
    bg: "bg-purple-100",
  },
  delivered: {
    label: "Entregada",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  cancelled: {
    label: "Cancelada",
    color: "text-red-700",
    bg: "bg-red-100",
  },
};

interface StatusBadgeProps {
  status: OrderStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.color}`}>
      {config.label}
    </span>
  );
}

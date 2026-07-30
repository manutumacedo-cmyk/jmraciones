/**
 * Estadísticas del dashboard admin — KPIs con comparativa vs período
 * anterior, serie diaria de ingresos, desglose por estado y top productos.
 */

import { supabaseAdmin } from "../supabase";

/** Estados que cuentan como venta concretada (el pago ya ocurrió). */
const REVENUE_STATUSES = ["paid", "shipped", "delivered"];

const PERIOD_DAYS = 30;

export interface DailyRevenuePoint {
  date: string; // YYYY-MM-DD
  revenue: number;
  orders: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface TopProduct {
  name: string;
  imageUrl: string | null;
  units: number;
  revenue: number;
}

export interface AdminStatistics {
  periodDays: number;
  revenue: { current: number; previous: number };
  orders: { current: number; previous: number };
  profit: { current: number; itemsMissingCost: number };
  avgOrderValue: number;
  pendingOrders: number;
  confirmedOrders: number;
  totalOrders: number;
  dailyRevenue: DailyRevenuePoint[];
  statusBreakdown: StatusCount[];
  topProducts: TopProduct[];
}

/**
 * Ganancia de las órdenes cobradas: (precio de venta - precio de compra) x
 * cantidad. Los items cuya ración no tiene cost_price cargado se excluyen
 * y se cuentan aparte, así el dashboard avisa que la ganancia es parcial.
 */
async function getProfitForOrders(orderIds: number[]) {
  if (orderIds.length === 0) {
    return { totalProfit: 0, itemsMissingCost: 0 };
  }

  const admin = supabaseAdmin();
  const { data: items } = await admin
    .from("order_items")
    .select("quantity, unit_price, product_variants(cost_price)")
    .in("order_id", orderIds);

  let totalProfit = 0;
  let itemsMissingCost = 0;

  for (const item of items || []) {
    const costPrice = (item as any).product_variants?.cost_price;
    if (costPrice === null || costPrice === undefined) {
      itemsMissingCost++;
      continue;
    }
    totalProfit += (item.unit_price - costPrice) * item.quantity;
  }

  return { totalProfit, itemsMissingCost };
}

/** Serie diaria (un punto por día, incluyendo días sin ventas). */
function buildDailySeries(
  orders: { total: number; created_at: string }[],
  from: Date,
  days: number
): DailyRevenuePoint[] {
  const byDate = new Map<string, { revenue: number; orders: number }>();

  for (const order of orders) {
    const date = order.created_at.slice(0, 10);
    const entry = byDate.get(date) || { revenue: 0, orders: 0 };
    entry.revenue += order.total;
    entry.orders += 1;
    byDate.set(date, entry);
  }

  const series: DailyRevenuePoint[] = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(from);
    day.setDate(day.getDate() + i);
    const date = day.toISOString().slice(0, 10);
    const entry = byDate.get(date);
    series.push({
      date,
      revenue: entry?.revenue || 0,
      orders: entry?.orders || 0,
    });
  }
  return series;
}

/** Top productos por ingresos dentro de un set de órdenes. */
async function getTopProducts(
  orderIds: number[],
  limit = 5
): Promise<TopProduct[]> {
  if (orderIds.length === 0) return [];

  const admin = supabaseAdmin();
  const { data: items } = await admin
    .from("order_items")
    .select("quantity, total, product_variants(products(name, image_url))")
    .in("order_id", orderIds);

  const byProduct = new Map<string, TopProduct>();
  for (const item of items || []) {
    const product = (item as any).product_variants?.products;
    if (!product?.name) continue;
    const entry = byProduct.get(product.name) || {
      name: product.name,
      imageUrl: product.image_url || null,
      units: 0,
      revenue: 0,
    };
    entry.units += item.quantity;
    entry.revenue += item.total;
    byProduct.set(product.name, entry);
  }

  return Array.from(byProduct.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

/**
 * Obtener estadísticas del dashboard.
 */
export async function getAdminStatistics(): Promise<AdminStatistics> {
  const admin = supabaseAdmin();

  const now = new Date();
  const currentFrom = new Date(now);
  currentFrom.setDate(currentFrom.getDate() - PERIOD_DAYS);
  currentFrom.setHours(0, 0, 0, 0);
  const previousFrom = new Date(currentFrom);
  previousFrom.setDate(previousFrom.getDate() - PERIOD_DAYS);

  // Una sola query trae los últimos 60 días; el resto se agrega en memoria.
  const { data: recentOrders, error } = await admin
    .from("orders")
    .select("id, total, status, created_at")
    .gte("created_at", previousFrom.toISOString());

  if (error) {
    throw new Error(`Failed to fetch statistics: ${error.message}`);
  }

  // Supabase tipa status/created_at como nullable; acá se normalizan.
  const all = (recentOrders || [])
    .filter((o) => o.created_at !== null)
    .map((o) => ({
      id: o.id,
      total: o.total,
      status: o.status || "",
      created_at: o.created_at as string,
    }));
  const currentIso = currentFrom.toISOString();
  const currentPeriod = all.filter((o) => o.created_at >= currentIso);
  const previousPeriod = all.filter((o) => o.created_at < currentIso);

  const isRevenue = (o: { status: string }) =>
    REVENUE_STATUSES.includes(o.status);

  const currentPaid = currentPeriod.filter(isRevenue);
  const previousPaid = previousPeriod.filter(isRevenue);

  const sumTotal = (orders: { total: number }[]) =>
    orders.reduce((sum, o) => sum + o.total, 0);

  const revenueCurrent = sumTotal(currentPaid);
  const paidOrderIds = currentPaid.map((o) => o.id);

  const [profitData, topProducts] = await Promise.all([
    getProfitForOrders(paidOrderIds),
    getTopProducts(paidOrderIds),
  ]);

  // Desglose por estado del período actual
  const statusCounts = new Map<string, number>();
  for (const order of currentPeriod) {
    statusCounts.set(order.status, (statusCounts.get(order.status) || 0) + 1);
  }
  const statusBreakdown = Array.from(statusCounts.entries())
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);

  // Contadores globales (todo el histórico, no solo 30 días)
  const [pendingRes, confirmedRes, totalRes] = await Promise.all([
    admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending_payment"),
    admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed"),
    admin.from("orders").select("id", { count: "exact", head: true }),
  ]);

  return {
    periodDays: PERIOD_DAYS,
    revenue: { current: revenueCurrent, previous: sumTotal(previousPaid) },
    orders: { current: currentPeriod.length, previous: previousPeriod.length },
    profit: {
      current: profitData.totalProfit,
      itemsMissingCost: profitData.itemsMissingCost,
    },
    avgOrderValue:
      currentPaid.length > 0 ? revenueCurrent / currentPaid.length : 0,
    pendingOrders: pendingRes.count || 0,
    confirmedOrders: confirmedRes.count || 0,
    totalOrders: totalRes.count || 0,
    dailyRevenue: buildDailySeries(currentPaid, currentFrom, PERIOD_DAYS),
    statusBreakdown,
    topProducts,
  };
}

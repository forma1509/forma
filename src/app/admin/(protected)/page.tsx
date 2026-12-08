import { DashboardView, type DashboardMetrics } from "@/admin/DashboardView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const thirtyDaysAgo = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);

  type OrderSummaryRow = {
    id: string;
    order_code: string;
    customer_name: string;
    business_name: string;
    template_id: string | null;
    total: number;
    advance_amount: number;
    payment_status: string;
    status: string;
    created_at: string;
  };

  let orders: OrderSummaryRow[] = [];
  let templates: Array<{ id: string; name_en: string }> = [];
  let orderFeatures: Array<{ features: { name_en?: string } | Array<{ name_en?: string }> | null }> = [];

  try {
    const admin = createSupabaseAdminClient();
    const [ordersRes, tplRes, featRes] = await Promise.all([
      admin
        .from("orders")
        .select(
          "id, order_code, customer_name, business_name, template_id, total, advance_amount, payment_status, status, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(500),
      admin.from("templates").select("id, name_en"),
      admin
        .from("order_features")
        .select("price_at_order, features(name_en)")
        .gt("price_at_order", 0)
        .limit(500),
    ]);
    orders = (ordersRes.data ?? []) as OrderSummaryRow[];
    templates = (tplRes.data ?? []) as Array<{ id: string; name_en: string }>;
    orderFeatures = (featRes.data ?? []) as Array<{
      features: { name_en?: string } | Array<{ name_en?: string }> | null;
    }>;
  } catch (err) {
    console.error("Admin dashboard data load fallback:", err);
  }

  const list = orders;
  const tplNameById = new Map(templates.map((t) => [t.id, t.name_en]));

  let newToday = 0;
  let awaitingPayment = 0;
  let inProgress = 0;
  let deliveredThisMonth = 0;
  let advanceRevenue = 0;
  let totalRevenue = 0;

  const dayMap = new Map<string, number>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
    dayMap.set(d.toISOString().slice(0, 10), 0);
  }

  const tplCounts = new Map<string, number>();

  for (const o of list) {
    const createdStr = typeof o.created_at === "string" ? o.created_at : "";
    const created = createdStr ? new Date(createdStr) : new Date(0);
    if (!Number.isNaN(created.getTime())) {
      if (created >= startOfToday) newToday += 1;
      if (o.status === "delivered" && created >= startOfMonth) deliveredThisMonth += 1;
    }
    if (o.payment_status === "submitted") awaitingPayment += 1;
    if (o.status === "in_progress" || o.status === "review") inProgress += 1;
    if (o.status !== "cancelled") {
      totalRevenue += Number(o.total ?? 0);
      if (o.payment_status === "verified") {
        advanceRevenue += Number(o.advance_amount ?? 0);
      }
    }

    const dayKey = createdStr.slice(0, 10);
    if (dayKey && dayMap.has(dayKey)) {
      dayMap.set(dayKey, (dayMap.get(dayKey) ?? 0) + 1);
    }

    if (o.template_id) {
      const tName = tplNameById.get(o.template_id) ?? "Template";
      tplCounts.set(tName, (tplCounts.get(tName) ?? 0) + 1);
    }
  }

  const addonCounts = new Map<string, number>();
  orderFeatures.forEach((row) => {
    const featObj = Array.isArray(row.features) ? row.features[0] : row.features;
    const name = featObj?.name_en;
    if (name) {
      addonCounts.set(name, (addonCounts.get(name) ?? 0) + 1);
    }
  });

  const metrics: DashboardMetrics = {
    newToday,
    awaitingPayment,
    inProgress,
    deliveredThisMonth,
    advanceRevenue,
    totalRevenue,
    dailyCounts: Array.from(dayMap.entries()).map(([date, count]) => ({ date, count })),
    topTemplates: Array.from(tplCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
    topAddons: Array.from(addonCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
    latestOrders: list.slice(0, 10),
  };

  return <DashboardView metrics={metrics} />;
}

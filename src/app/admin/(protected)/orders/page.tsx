import { OrdersListView, type AdminOrderRow } from "@/admin/OrdersListView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  let orders: Array<{
    id: string;
    order_code: string;
    created_at: string;
    customer_name: string;
    phone: string;
    business_name: string;
    template_id: string | null;
    package_id: string | null;
    total: number;
    advance_amount: number;
    payment_status: string;
    status: string;
  }> = [];
  let templates: Array<{ id: string; name_en: string }> = [];
  let packages: Array<{ id: string; name_en: string }> = [];

  try {
    const admin = createSupabaseAdminClient();
    const [ordersRes, tplRes, pkgRes] = await Promise.all([
      admin
        .from("orders")
        .select(
          "id, order_code, created_at, customer_name, phone, business_name, template_id, package_id, total, advance_amount, payment_status, status"
        )
        .order("created_at", { ascending: false })
        .limit(500),
      admin.from("templates").select("id, name_en"),
      admin.from("packages").select("id, name_en"),
    ]);
    orders = (ordersRes.data ?? []) as typeof orders;
    templates = (tplRes.data ?? []) as typeof templates;
    packages = (pkgRes.data ?? []) as typeof packages;
  } catch (err) {
    console.error("Admin orders page fallback:", err);
  }

  const tplMap = new Map(templates.map((t) => [t.id, t.name_en]));
  const pkgMap = new Map(packages.map((p) => [p.id, p.name_en]));

  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    order_code: o.order_code,
    created_at: typeof o.created_at === "string" ? o.created_at : new Date().toISOString(),
    customer_name: o.customer_name,
    phone: o.phone,
    business_name: o.business_name,
    template_name: (o.template_id && tplMap.get(o.template_id)) || "Template",
    package_name: (o.package_id && pkgMap.get(o.package_id)) || "Package",
    total: Number(o.total ?? 0),
    advance_amount: Number(o.advance_amount ?? 0),
    payment_status: o.payment_status,
    status: o.status,
  }));

  return (
    <OrdersListView
      orders={rows}
      templates={templates.map((t) => t.name_en)}
    />
  );
}

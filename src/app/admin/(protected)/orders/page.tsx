import { OrdersListView, type AdminOrderRow } from "@/admin/OrdersListView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = createSupabaseAdminClient();
  const [{ data: orders }, { data: templates }, { data: packages }] = await Promise.all([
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

  const tplMap = new Map((templates ?? []).map((t: { id: string; name_en: string }) => [t.id, t.name_en]));
  const pkgMap = new Map((packages ?? []).map((p: { id: string; name_en: string }) => [p.id, p.name_en]));

  const rows: AdminOrderRow[] = (orders ?? []).map((o) => ({
    id: o.id,
    order_code: o.order_code,
    created_at: o.created_at,
    customer_name: o.customer_name,
    phone: o.phone,
    business_name: o.business_name,
    template_name: (o.template_id && tplMap.get(o.template_id)) || "Template",
    package_name: (o.package_id && pkgMap.get(o.package_id)) || "Package",
    total: o.total,
    advance_amount: o.advance_amount,
    payment_status: o.payment_status,
    status: o.status,
  }));

  return (
    <OrdersListView
      orders={rows}
      templates={(templates ?? []).map((t: { name_en: string }) => t.name_en)}
    />
  );
}

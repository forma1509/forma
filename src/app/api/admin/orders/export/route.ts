import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createSupabaseAdminClient();
  const { data: orders } = await admin
    .from("orders")
    .select(
      "order_code, created_at, customer_name, phone, business_name, district, total, advance_amount, payment_status, status, utm_source, utm_campaign"
    )
    .order("created_at", { ascending: false })
    .limit(2000);

  const header = [
    "order_code",
    "created_at",
    "customer_name",
    "phone",
    "business_name",
    "district",
    "total",
    "advance_amount",
    "payment_status",
    "status",
    "utm_source",
    "utm_campaign",
  ].join(",");

  const rows = (orders ?? []).map((o) =>
    [
      csvCell(o.order_code),
      csvCell(o.created_at),
      csvCell(o.customer_name),
      csvCell(o.phone),
      csvCell(o.business_name),
      csvCell(o.district),
      csvCell(o.total),
      csvCell(o.advance_amount),
      csvCell(o.payment_status),
      csvCell(o.status),
      csvCell(o.utm_source),
      csvCell(o.utm_campaign),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="forma-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

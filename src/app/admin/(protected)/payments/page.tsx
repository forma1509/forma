import { redirect } from "next/navigation";
import { PaymentsAdminView, type AdminSmsLogRow } from "@/admin/PaymentsAdminView";
import { requireAdmin } from "@/lib/adminAuth";
import { resolveMethodBrandColor, type PublicPaymentMethod } from "@/lib/catalog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");

  const supabase = createSupabaseAdminClient();
  const [{ data: rawMethods }, { data: smsLogs }, { data: secretRow }] = await Promise.all([
    supabase.from("payment_methods").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("payment_sms_logs")
      .select("*")
      .order("received_at", { ascending: false })
      .limit(40),
    supabase.from("settings").select("value").eq("key", "payment_sms_webhook_secret").maybeSingle(),
  ]);

  const methods: Array<PublicPaymentMethod & { is_active: boolean }> = (rawMethods ?? []).map(
    (row: Record<string, unknown>) => ({
      id: String(row.id),
      slug: String(row.slug ?? "bkash"),
      name: String(row.name ?? "bKash"),
      logo_url: (row.logo_url as string | null) ?? null,
      account_number: String(row.account_number ?? ""),
      account_type: String(row.account_type ?? "Personal"),
      brand_color: resolveMethodBrandColor(String(row.slug ?? ""), row.brand_color),
      instructions_bn: String(row.instructions_bn ?? ""),
      instructions_en: String(row.instructions_en ?? ""),
      require_trxid: Boolean(row.require_trxid ?? true),
      require_screenshot: Boolean(row.require_screenshot ?? false),
      is_active: Boolean(row.is_active ?? true),
      sort_order: typeof row.sort_order === "number" ? row.sort_order : 1,
    })
  );

  const webhookSecret =
    typeof secretRow?.value === "string" && secretRow.value
      ? secretRow.value
      : "forma-sms-verify-2026";

  return (
    <PaymentsAdminView
      methods={methods}
      smsLogs={(smsLogs as AdminSmsLogRow[] | null) ?? []}
      webhookSecret={webhookSecret}
    />
  );
}

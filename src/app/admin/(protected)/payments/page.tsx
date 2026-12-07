import { redirect } from "next/navigation";
import { PaymentsAdminView } from "@/admin/PaymentsAdminView";
import { requireAdmin } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");

  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("payment_methods")
    .select("*")
    .order("sort_order", { ascending: true });

  return <PaymentsAdminView methods={data ?? []} />;
}

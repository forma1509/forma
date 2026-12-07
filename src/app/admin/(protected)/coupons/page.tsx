import { CouponsAdminView, type AdminCouponRow } from "@/admin/CouponsAdminView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return <CouponsAdminView coupons={(data as AdminCouponRow[] | null) ?? []} />;
}

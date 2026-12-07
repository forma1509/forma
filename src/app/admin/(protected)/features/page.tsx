import { FeaturesAdminView } from "@/admin/FeaturesAdminView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminFeaturesPage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("features")
    .select("*")
    .order("sort_order", { ascending: true });

  return <FeaturesAdminView features={data ?? []} />;
}

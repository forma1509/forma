import { TemplatesAdminView } from "@/admin/TemplatesAdminView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("templates")
    .select("*")
    .order("sort_order", { ascending: true });

  return <TemplatesAdminView templates={data ?? []} />;
}

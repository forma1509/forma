import { ClientsAdminView } from "@/admin/ClientsAdminView";
import type { ClientProfileRow } from "@/lib/clientAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("client_profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return <ClientsAdminView clients={(data as ClientProfileRow[] | null) ?? []} />;
}

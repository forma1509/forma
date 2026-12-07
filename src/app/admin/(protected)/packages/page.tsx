import { PackagesAdminView } from "@/admin/PackagesAdminView";
import { normalizePackageRow } from "@/lib/catalog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const supabase = createSupabaseAdminClient();
  const [{ data: pkgs }, { data: mappings }, { data: features }] = await Promise.all([
    supabase.from("packages").select("*").order("sort_order", { ascending: true }),
    supabase.from("package_features").select("package_id, feature_id"),
    supabase.from("features").select("*").order("sort_order", { ascending: true }),
  ]);

  const map = new Map<string, string[]>();
  (mappings ?? []).forEach((m: { package_id: string; feature_id: string }) => {
    const arr = map.get(m.package_id) ?? [];
    arr.push(m.feature_id);
    map.set(m.package_id, arr);
  });

  return (
    <PackagesAdminView
      packages={(pkgs ?? []).map((p: Record<string, unknown>) => ({
        ...normalizePackageRow(p, map.get(String(p.id)) ?? []),
        is_active: Boolean(p.is_active ?? true),
      }))}
      features={features ?? []}
    />
  );
}

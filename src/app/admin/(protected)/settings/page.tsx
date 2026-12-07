import { redirect } from "next/navigation";
import { SettingsAdminView } from "@/admin/SettingsAdminView";
import { requireAdmin } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");

  const supabase = createSupabaseAdminClient();
  const [{ data: settingsRows }, { data: pages }, { data: faqs }] = await Promise.all([
    supabase.from("settings").select("key, value"),
    supabase.from("pages").select("slug, title_bn, title_en, body_bn, body_en").order("slug"),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
  ]);

  const settingsMap: Record<string, unknown> = {};
  (settingsRows ?? []).forEach((r: { key: string; value: unknown }) => {
    settingsMap[r.key] = r.value;
  });

  return (
    <SettingsAdminView
      data={{
        settingsMap,
        pages: pages ?? [],
        faqs: faqs ?? [],
      }}
    />
  );
}

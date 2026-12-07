import { redirect } from "next/navigation";
import { UsersAdminView, type AdminUserRow } from "@/admin/UsersAdminView";
import { requireAdmin } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");

  const supabase = createSupabaseAdminClient();
  const [{ data: profiles }, { data: authList }] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: true }),
    supabase.auth.admin.listUsers(),
  ]);

  const emailById = new Map(
    (authList?.users ?? []).map((u) => [u.id, u.email ?? ""])
  );

  const users: AdminUserRow[] = (profiles ?? []).map((p) => ({
    id: p.id,
    user_id: p.user_id,
    full_name: p.full_name,
    email: emailById.get(p.user_id) ?? "",
    role: p.role,
    is_active: p.is_active,
  }));

  return <UsersAdminView users={users} currentUserId={admin.userId} />;
}

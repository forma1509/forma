import type { Metadata } from "next";
import { AdminShell } from "@/admin/AdminShell";
import { requireAdmin } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Forma Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  let newOrdersCount = 0;
  try {
    const supabase = createSupabaseAdminClient();
    const { count } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", ["new", "payment_pending"]);
    newOrdersCount = count ?? 0;
  } catch {
    newOrdersCount = 0;
  }

  return (
    <AdminShell admin={admin} newOrdersCount={newOrdersCount}>
      {children}
    </AdminShell>
  );
}

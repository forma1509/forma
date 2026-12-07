import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginView } from "@/admin/AdminLoginView";
import { getAdminSession } from "@/lib/adminAuth";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const existing = await getAdminSession();
  if (existing) {
    redirect("/admin");
  }

  const { turnstileSiteKey } = getPublicEnv();

  return (
    <AdminLoginView
      supabaseConfigured={isSupabaseConfigured()}
      turnstileSiteKey={turnstileSiteKey}
    />
  );
}

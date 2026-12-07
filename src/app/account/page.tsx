import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { ClientAccountView, type ClientOrderSummary } from "@/components/public/ClientAccountView";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { getPublicSiteSettings } from "@/lib/settings";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account & Receipts",
  description: "Manage your Forma client profile, saved orders, and payment receipts.",
};

export default async function ClientAccountPage() {
  const [{ settings, paymentBadges }, session] = await Promise.all([
    getPublicSiteSettings(),
    getCurrentClientSession(),
  ]);

  if (!session) {
    redirect("/login?next=/account");
  }

  const admin = createSupabaseAdminClient();
  const filters: string[] = [`client_user_id.eq.${session.userId}`];
  if (session.profile?.phone) filters.push(`phone.eq.${session.profile.phone}`);
  if (session.profile?.email) filters.push(`email.eq.${session.profile.email}`);

  const { data: orders } = await admin
    .from("orders")
    .select(
      "id, order_code, receipt_number, business_name, status, payment_status, total, advance_amount, domain_choice, domain_name, coupon_code, live_site_url, customer_admin_url, created_at"
    )
    .or(filters.join(","))
    .order("created_at", { ascending: false })
    .limit(30);

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <ClientAccountView
        initialProfile={session.profile}
        initialOrders={(orders as ClientOrderSummary[] | null) ?? []}
      />
    </PublicShell>
  );
}

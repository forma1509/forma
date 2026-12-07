import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { ClientLoginView } from "@/components/public/ClientLoginView";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Login & Profile",
  description: "Sign in or create your Forma client profile using email, Google, or phone number.",
};

export default async function ClientLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ settings, paymentBadges }, session, sp] = await Promise.all([
    getPublicSiteSettings(),
    getCurrentClientSession(),
    searchParams,
  ]);

  if (session) {
    redirect(sp.next?.startsWith("/") ? sp.next : "/account");
  }

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <ClientLoginView nextUrl={sp.next?.startsWith("/") ? sp.next : "/account"} />
    </PublicShell>
  );
}

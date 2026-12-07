import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { InfoPageView } from "@/components/public/InfoPageView";
import { getPublicPageBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default async function PrivacyPage() {
  const [{ settings, paymentBadges }, page] = await Promise.all([
    getPublicSiteSettings(),
    getPublicPageBySlug("privacy"),
  ]);
  if (!page) notFound();
  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <InfoPageView page={page} />
    </PublicShell>
  );
}

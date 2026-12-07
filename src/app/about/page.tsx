import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { InfoPageView } from "@/components/public/InfoPageView";
import { getPublicPageBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "About Forma — websites built for Bangladeshi small online sellers.",
};

export default async function AboutPage() {
  const [{ settings, paymentBadges }, page] = await Promise.all([
    getPublicSiteSettings(),
    getPublicPageBySlug("about"),
  ]);
  if (!page) notFound();
  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <InfoPageView page={page} />
    </PublicShell>
  );
}

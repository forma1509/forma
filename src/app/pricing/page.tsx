import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { PricingView } from "@/components/public/PricingView";
import { getPublicFeatures, getPublicPackages } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Transparent website packages and add-on pricing in BDT.",
};

export default async function PricingPage() {
  const [{ settings, paymentBadges }, packages, features] = await Promise.all([
    getPublicSiteSettings(),
    getPublicPackages(),
    getPublicFeatures(),
  ]);

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <PricingView packages={packages} features={features} />
    </PublicShell>
  );
}

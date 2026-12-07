import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { FeaturesSelectionView } from "@/customizer/FeaturesSelectionView";
import { getPublicFeatures, getPublicPackages, getPublicTemplateBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Choose Features",
  description: "Select a website package and add-on features with transparent BDT pricing.",
};

export default async function FeaturesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings, paymentBadges }, template, packages, features] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTemplateBySlug(slug),
    getPublicPackages(),
    getPublicFeatures(),
  ]);

  if (!template) notFound();

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <FeaturesSelectionView
        template={template}
        packages={packages}
        features={features}
        advancePercent={settings.advancePercent}
      />
    </PublicShell>
  );
}

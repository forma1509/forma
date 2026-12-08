import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { TemplatesGalleryView } from "@/components/public/TemplatesGalleryView";
import { getPublicTemplates } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Templates",
  description: "Choose from 8 mobile-first e-commerce templates tailored for Bangladeshi small businesses.",
};

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; shop?: string }>;
}) {
  const [{ settings, paymentBadges }, templates, query] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTemplates(),
    searchParams,
  ]);

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <TemplatesGalleryView
        templates={templates}
        initialDomain={query.domain}
        initialShop={query.shop}
      />
    </PublicShell>
  );
}

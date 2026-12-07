import { PublicShell } from "@/components/layout/PublicShell";
import { HomeView } from "@/components/public/HomeView";
import {
  getPublicFaqs,
  getPublicFeatures,
  getPublicPackages,
  getPublicTemplates,
  getPublishedReviews,
} from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings, paymentBadges }, templates, packages, features, faqs, reviews] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublicTemplates(),
      getPublicPackages(),
      getPublicFeatures(),
      getPublicFaqs(),
      getPublishedReviews(),
    ]);

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <HomeView
        settings={settings}
        templates={templates}
        packages={packages}
        features={features}
        faqs={faqs}
        reviews={reviews}
      />
    </PublicShell>
  );
}

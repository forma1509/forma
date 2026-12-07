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
import { getPublicEnv } from "@/lib/env";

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

  const { siteUrl } = getPublicEnv();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: settings.businessName,
        url: siteUrl,
        logo: `${siteUrl}${settings.logoPrimaryUrl}`,
        email: settings.email,
        telephone: settings.phone,
      },
      {
        "@type": "Service",
        name: `${settings.businessName} — Custom E-Commerce Website Service`,
        serviceType: "E-commerce website design and development",
        provider: { "@type": "Organization", name: settings.businessName },
        areaServed: "BD",
      },
    ],
  };

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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

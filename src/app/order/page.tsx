import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { OrderCheckoutView } from "@/components/public/OrderCheckoutView";
import {
  getPublicFeatures,
  getPublicPackages,
  getPublicPaymentMethods,
  getPublicTemplates,
} from "@/lib/catalog";
import { getPublicEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Place Order",
  description: "Complete your business details and advance payment to start your website build.",
};

export default async function OrderPage() {
  const [{ settings, paymentBadges }, templates, packages, features, paymentMethods] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublicTemplates(),
      getPublicPackages(),
      getPublicFeatures(),
      getPublicPaymentMethods(),
    ]);

  const { turnstileSiteKey } = getPublicEnv();

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <OrderCheckoutView
        templates={templates}
        packages={packages}
        features={features}
        paymentMethods={paymentMethods}
        settings={settings}
        turnstileSiteKey={turnstileSiteKey}
      />
    </PublicShell>
  );
}

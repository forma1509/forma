import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { OrderCheckoutView } from "@/components/public/OrderCheckoutView";
import {
  getPublicFeatures,
  getPublicPackages,
  getPublicPaymentMethods,
  getPublicTemplates,
} from "@/lib/catalog";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { getPublicEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Place Order",
  description: "Complete your business details, domain, coupon, and branded payment to start your website build.",
};

export default async function OrderPage() {
  const [{ settings, paymentBadges }, templates, packages, features, paymentMethods, clientSession] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublicTemplates(),
      getPublicPackages(),
      getPublicFeatures(),
      getPublicPaymentMethods(),
      getCurrentClientSession(),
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
        clientProfile={clientSession?.profile ?? null}
      />
    </PublicShell>
  );
}

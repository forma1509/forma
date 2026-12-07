import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { TrackOrderView } from "@/components/public/TrackOrderView";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your Forma website build order status using your order code and phone number.",
};

export default async function TrackPage() {
  const { settings, paymentBadges } = await getPublicSiteSettings();
  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <TrackOrderView />
    </PublicShell>
  );
}

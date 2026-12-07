import { PublicShell } from "@/components/layout/PublicShell";
import { HomeFoundationView } from "@/components/layout/HomeFoundationView";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, paymentBadges } = await getPublicSiteSettings();

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <HomeFoundationView />
    </PublicShell>
  );
}

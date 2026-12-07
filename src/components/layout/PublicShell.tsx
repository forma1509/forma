import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingChat } from "./FloatingChat";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { getPublicEnv } from "@/lib/env";
import type { PublicPaymentBadge, PublicSiteSettings } from "@/lib/settings";

export async function PublicShell({
  settings,
  paymentBadges,
  children,
}: {
  settings: PublicSiteSettings;
  paymentBadges: PublicPaymentBadge[];
  children: React.ReactNode;
}) {
  const [{ turnstileSiteKey }, clientSession] = await Promise.all([
    Promise.resolve(getPublicEnv()),
    getCurrentClientSession(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3F0] text-[#121829]">
      <SiteHeader
        settings={settings}
        clientName={clientSession?.profile?.full_name || null}
        isSignedIn={Boolean(clientSession)}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} paymentBadges={paymentBadges} />
      <FloatingChat settings={settings} />
      <TrackingScripts
        metaPixelId={settings.metaPixelId}
        ga4Id={settings.ga4Id}
        turnstileSiteKey={turnstileSiteKey}
      />
    </div>
  );
}

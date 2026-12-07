import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingChat } from "./FloatingChat";
import type { PublicPaymentBadge, PublicSiteSettings } from "@/lib/settings";

export function PublicShell({
  settings,
  paymentBadges,
  children,
}: {
  settings: PublicSiteSettings;
  paymentBadges: PublicPaymentBadge[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3F0] text-[#121829]">
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} paymentBadges={paymentBadges} />
      <FloatingChat settings={settings} />
    </div>
  );
}

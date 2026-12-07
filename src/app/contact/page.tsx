import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { ContactPageView } from "@/components/public/ContactPageView";
import { getPublicPageBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the Forma team via WhatsApp, Messenger, phone, or email.",
};

export default async function ContactPage() {
  const [{ settings, paymentBadges }, page] = await Promise.all([
    getPublicSiteSettings(),
    getPublicPageBySlug("contact"),
  ]);
  if (!page) notFound();
  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <ContactPageView page={page} settings={settings} />
    </PublicShell>
  );
}

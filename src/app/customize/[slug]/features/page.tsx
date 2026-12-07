import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Card } from "@/components/ui";
import { getPublicTemplateBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function FeaturesStepPlaceholder({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings, paymentBadges }, template] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTemplateBySlug(slug),
  ]);

  if (!template) notFound();

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <section className="mx-auto max-w-2xl px-4 py-14">
        <Card className="space-y-4">
          <Badge variant="orange">Phase 4 — Features & Order Flow</Badge>
          <h1 className="text-2xl font-extrabold text-[#121829]">
            {template.name_bn} — Features & Checkout
          </h1>
          <p className="text-sm text-[#5A6175]">
            Your customization choices are saved in your browser draft. The full features checklist, package upgrade suggestions, and order checkout page will be built in Phase 4.
          </p>
          <Link
            href={`/customize/${template.slug}`}
            className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#121829] px-4 text-sm font-bold text-white"
          >
            ← Back to customizer
          </Link>
        </Card>
      </section>
    </PublicShell>
  );
}

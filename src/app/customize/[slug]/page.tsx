import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { CustomizerWorkspace } from "@/customizer/CustomizerWorkspace";
import { getPublicFeatures, getPublicTemplateBySlug } from "@/lib/catalog";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = await getPublicTemplateBySlug(slug);
  if (!template) return { title: "Template not found" };
  return {
    title: `Customize ${template.name_en}`,
    description: template.description_en,
  };
}

export default async function CustomizePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings, paymentBadges }, template, features] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTemplateBySlug(slug),
    getPublicFeatures(),
  ]);

  if (!template) notFound();

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      <CustomizerWorkspace template={template} features={features} />
    </PublicShell>
  );
}

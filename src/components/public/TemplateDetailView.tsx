"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card, PriceTag } from "@/components/ui";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { trackGaEvent, trackMetaEvent } from "@/lib/analytics";
import type { PublicFeature, PublicTemplate } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function TemplateDetailView({
  template,
  features,
}: {
  template: PublicTemplate;
  features: PublicFeature[];
}) {
  const { locale, dict } = useLanguage();
  const [viewport, setViewport] = React.useState<"desktop" | "phone">("phone");

  React.useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: template.slug,
      content_category: template.shop_type,
      value: template.base_price,
      currency: "BDT",
    });
    trackGaEvent("view_item", {
      currency: "BDT",
      value: template.base_price,
      items: [{ item_id: template.slug, item_name: template.name_en, item_category: template.shop_type }],
    });
  }, [template.slug, template.shop_type, template.base_price, template.name_en]);

  const coreFeatures = features.filter((f) => f.addon_price === 0).slice(0, 8);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/templates"
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#5A6175] hover:text-[#121829]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.templates.detail.backToGallery}</span>
        </Link>

        <div className="inline-flex rounded-xl border border-[#d6d3cb] bg-white p-1">
          <button
            type="button"
            onClick={() => setViewport("phone")}
            className={cn(
              "min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-bold cursor-pointer",
              viewport === "phone" ? "bg-[#121829] text-white" : "text-[#5A6175]"
            )}
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>{dict.templates.detail.phoneView}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={cn(
              "min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-bold cursor-pointer",
              viewport === "desktop" ? "bg-[#121829] text-white" : "text-[#5A6175]"
            )}
          >
            <Monitor className="h-4 w-4" aria-hidden="true" />
            <span>{dict.templates.detail.desktopView}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Live Interactive Preview inside Device Frame */}
        <div className="lg:col-span-7">
          <DeviceFrame
            mode={viewport === "phone" ? "phone" : "browser"}
            urlLabel={`${template.slug.split("-")[0]}.com.bd`}
          >
            <TemplatePreview
              template={template}
              locale={locale}
              mode="interactive"
              viewport={viewport}
            />
          </DeviceFrame>
        </div>

        {/* Details & CTA */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="default">
                  {dict.templates.shopTypes[template.shop_type] ?? template.shop_type}
                </Badge>
                {template.is_featured ? (
                  <Badge variant="orange">{dict.templates.popularBadge}</Badge>
                ) : null}
                {template.is_new ? (
                  <Badge variant="navy">{dict.templates.newBadge}</Badge>
                ) : null}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                {locale === "bn" ? template.name_bn : template.name_en}
              </h1>
              <p className="text-sm text-[#5A6175] leading-relaxed">
                {locale === "bn" ? template.description_bn : template.description_en}
              </p>
            </div>

            <div className="rounded-xl bg-[#F5F3F0] p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5A6175]">
                {dict.templates.detail.startingPrice}
              </span>
              <PriceTag amount={template.base_price} locale={locale} size="lg" />
            </div>

            <Link
              href={`/customize/${template.slug}`}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8590C] px-6 py-3 text-base font-bold text-white hover:bg-[#cf4e08] shadow-sm transition-colors"
            >
              <span>{dict.templates.detail.customizeBtn}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>

            <div className="space-y-2.5 pt-2 border-t border-[#e5e2db]">
              <h2 className="text-sm font-bold text-[#121829]">
                {dict.templates.detail.pagesIncluded}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {template.included_pages.map((pageKey) => (
                  <span
                    key={pageKey}
                    className="rounded-lg bg-[#F5F3F0] px-2.5 py-1 text-xs font-medium text-[#121829]"
                  >
                    {dict.templates.detail.pageNames[pageKey] ?? pageKey}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#e5e2db]">
              <h2 className="text-sm font-bold text-[#121829]">
                {dict.templates.detail.coreFeatures}
              </h2>
              <ul className="space-y-2 text-sm text-[#5A6175]">
                {coreFeatures.map((feat) => (
                  <li key={feat.id} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#E8590C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{locale === "bn" ? feat.name_bn : feat.name_en}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

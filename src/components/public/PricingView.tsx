"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card, PriceTag } from "@/components/ui";
import type { PublicFeature, PublicPackage } from "@/lib/catalog";
import { formatNumber, formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";
import { OwnershipCompare } from "./OwnershipCompare";

export function PricingView({
  packages,
  features,
}: {
  packages: PublicPackage[];
  features: PublicFeature[];
}) {
  const { locale, dict } = useLanguage();
  const featureById = React.useMemo(
    () => new Map(features.map((f) => [f.id, f])),
    [features]
  );

  const groupedAddons = React.useMemo(() => {
    const map = new Map<string, PublicFeature[]>();
    features.forEach((f) => {
      const list = map.get(f.group_key) ?? [];
      list.push(f);
      map.set(f.group_key, list);
    });
    return Array.from(map.entries());
  }, [features]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      {/* Packages */}
      <section className="space-y-8">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="orange">{dict.pricing.badge}</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121829]">
            {dict.pricing.title}
          </h1>
          <p className="text-sm sm:text-base text-[#5A6175]">{dict.pricing.subtitle}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className={cn(
                "flex flex-col justify-between space-y-6",
                pkg.is_highlighted && "border-2 border-[#E8590C] ring-2 ring-[#E8590C]/10"
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-[#121829]">
                    {locale === "bn" ? pkg.name_bn : pkg.name_en}
                  </h2>
                  {pkg.is_highlighted ? (
                    <Badge variant="orange">{dict.pricing.popularTag}</Badge>
                  ) : null}
                </div>
                <p className="text-sm text-[#5A6175]">
                  {locale === "bn" ? pkg.description_bn : pkg.description_en}
                </p>
                <div>
                  <PriceTag amount={pkg.price} locale={locale} size="lg" />
                  <p className="mt-1 text-xs font-semibold text-[#E8590C]">
                    {pkg.includes_domain
                      ? locale === "bn"
                        ? `ডোমেইন ফ্রি + ${pkg.after_service_months} মাস আফটার-সার্ভিস`
                        : `Domain included + ${pkg.after_service_months} months service`
                      : locale === "bn"
                        ? `ডোমেইন ছাড়া (${formatPrice(pkg.price + pkg.domain_addon_price, locale)} ডোমেইনসহ)`
                        : `Without domain (${formatPrice(pkg.price + pkg.domain_addon_price, locale)} with domain)`}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#5A6175]">
                    {dict.pricing.deliveryDays}: {formatNumber(pkg.delivery_days, locale)}{" "}
                    {dict.common.days} · {pkg.included_feature_limit}{" "}
                    {locale === "bn" ? "টি ফিচার" : "features"}
                    {pkg.custom_feature_limit > 0
                      ? ` + ${pkg.custom_feature_limit} ${locale === "bn" ? "কাস্টম" : "custom"}`
                      : ""}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#e5e2db] space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5A6175]">
                    {dict.pricing.includedLabel}
                  </p>
                  <ul className="space-y-2 text-sm text-[#121829]">
                    {pkg.featureIds.map((fid) => {
                      const feat = featureById.get(fid);
                      if (!feat) return null;
                      return (
                        <li key={fid} className="flex items-start gap-2">
                          <Check
                            className="h-4 w-4 text-[#E8590C] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{locale === "bn" ? feat.name_bn : feat.name_en}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <Link
                href="/templates"
                className={cn(
                  "min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors",
                  pkg.is_highlighted
                    ? "bg-[#E8590C] text-white hover:bg-[#cf4e08]"
                    : "bg-[#121829] text-white hover:bg-[#1e2740]"
                )}
              >
                {dict.pricing.choosePackage}
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <div className="-mx-4 sm:-mx-6 -my-6 rounded-[32px] overflow-hidden">
        <OwnershipCompare proPrice={packages.find((p) => p.slug === "pro")?.price ?? 6000} />
      </div>

      {/* Features & Add-ons breakdown */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="default">{dict.pricing.addonsBadge}</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
            {dict.pricing.addonsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#5A6175]">{dict.pricing.addonsSubtitle}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {groupedAddons.map(([groupKey, list]) => (
            <Card key={groupKey} className="space-y-4">
              <h3 className="text-base font-extrabold text-[#121829] border-b border-[#e5e2db] pb-2">
                {dict.pricing.groups[groupKey] ?? groupKey}
              </h3>
              <ul className="space-y-3">
                {list.map((feat) => (
                  <li key={feat.id} className="flex items-start justify-between gap-3 text-sm">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#121829]">
                          {locale === "bn" ? feat.name_bn : feat.name_en}
                        </span>
                        {feat.is_popular ? (
                          <Badge variant="orange">{dict.templates.popularBadge}</Badge>
                        ) : null}
                      </div>
                      <p className="text-xs text-[#5A6175]">
                        {locale === "bn" ? feat.description_bn : feat.description_en}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-xs rounded-lg px-2.5 py-1 bg-[#F5F3F0] text-[#121829]">
                      {feat.addon_price === 0 ? (
                        dict.pricing.includedText
                      ) : (
                        <span className="inline-flex items-center gap-0.5">
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          {formatPrice(feat.addon_price, locale)}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

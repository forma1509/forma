"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles, TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, PriceTag } from "@/components/ui";
import type { PublicFeature, PublicPackage, PublicTemplate } from "@/lib/catalog";
import type { CustomizerState } from "./types";
import { calculateOrderPricing, findBetterPackageSuggestion } from "@/lib/pricing";
import { formatNumber, formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";

export function FeaturesSelectionView({
  template,
  packages,
  features,
  advancePercent,
}: {
  template: PublicTemplate;
  packages: PublicPackage[];
  features: PublicFeature[];
  advancePercent: number;
}) {
  const { locale, dict } = useLanguage();
  const router = useRouter();

  const [selectedPkgSlug, setSelectedPkgSlug] = React.useState<string>(
    packages.find((p) => p.is_highlighted)?.slug ?? packages[0]?.slug ?? "starter"
  );
  const [selectedFeatureSlugs, setSelectedFeatureSlugs] = React.useState<string[]>([]);

  // Hydrate customizer-selected features (e.g. logo-design) and saved selection
  React.useEffect(() => {
    try {
      const customizerRaw = window.localStorage.getItem(`forma_customizer_${template.slug}`);
      const selectionRaw = window.localStorage.getItem("forma_order_selection");

      const initialSlugs = new Set<string>();
      if (customizerRaw) {
        const parsed = JSON.parse(customizerRaw) as Partial<CustomizerState>;
        (parsed.selectedFeatureSlugs ?? []).forEach((s) => initialSlugs.add(s));
        if (parsed.logoMode === "design_for_me") initialSlugs.add("logo-design");
      }

      if (selectionRaw) {
        const sel = JSON.parse(selectionRaw) as {
          templateSlug?: string;
          packageSlug?: string;
          featureSlugs?: string[];
        };
        if (sel.templateSlug === template.slug) {
          if (sel.packageSlug) setSelectedPkgSlug(sel.packageSlug);
          (sel.featureSlugs ?? []).forEach((s) => initialSlugs.add(s));
        }
      }
      setSelectedFeatureSlugs(Array.from(initialSlugs));
    } catch {
      // Ignore storage errors
    }
  }, [template.slug]);

  const selectedPackage =
    packages.find((p) => p.slug === selectedPkgSlug) ?? packages[0];

  const includedFeatureIds = React.useMemo(
    () => new Set(selectedPackage?.featureIds ?? []),
    [selectedPackage]
  );

  const selectedFeatureIds = React.useMemo(() => {
    const slugSet = new Set(selectedFeatureSlugs);
    return features.filter((f) => slugSet.has(f.slug)).map((f) => f.id);
  }, [features, selectedFeatureSlugs]);

  const breakdown = React.useMemo(
    () =>
      selectedPackage
        ? calculateOrderPricing({
            selectedPackage,
            selectedFeatureIds,
            allFeatures: features,
            advancePercent,
          })
        : {
            packagePrice: 0,
            addonsTotal: 0,
            discountTotal: 0,
            total: 0,
            advancePercent,
            advanceAmount: 0,
            remainingAmount: 0,
            chargedFeatureIds: [],
          },
    [selectedPackage, selectedFeatureIds, features, advancePercent]
  );

  const upgradeSuggestion = React.useMemo(
    () =>
      selectedPackage
        ? findBetterPackageSuggestion({
            currentPackage: selectedPackage,
            allPackages: packages,
            selectedFeatureIds,
            allFeatures: features,
          })
        : null,
    [selectedPackage, packages, selectedFeatureIds, features]
  );

  const groupedFeatures = React.useMemo(() => {
    const map = new Map<string, PublicFeature[]>();
    features.forEach((f) => {
      const list = map.get(f.group_key) ?? [];
      list.push(f);
      map.set(f.group_key, list);
    });
    return Array.from(map.entries());
  }, [features]);

  const toggleFeature = (feat: PublicFeature) => {
    if (includedFeatureIds.has(feat.id)) return;
    setSelectedFeatureSlugs((prev) =>
      prev.includes(feat.slug)
        ? prev.filter((s) => s !== feat.slug)
        : [...prev, feat.slug]
    );
  };

  const handleContinue = () => {
    try {
      window.localStorage.setItem("forma_active_draft_slug", template.slug);
      window.localStorage.setItem(
        "forma_order_selection",
        JSON.stringify({
          templateSlug: template.slug,
          packageSlug: selectedPkgSlug,
          featureSlugs: selectedFeatureSlugs,
        })
      );
    } catch {
      // Ignore
    }
    router.push("/order");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-32 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <Link
            href={`/customize/${template.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5A6175] hover:text-[#121829]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "bn" ? "কাস্টমাইজারে ফিরুন" : "Back to customizer"}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
            {locale === "bn" ? "প্যাকেজ ও ফিচার বেছে নিন" : "Choose package & features"}
          </h1>
          <p className="text-sm text-[#5A6175]">
            {locale === "bn"
              ? `${template.name_bn}-এর জন্য প্যাকেজ সিলেক্ট করুন এবং প্রয়োজনে অতিরিক্ত ফিচার যোগ করুন।`
              : `Select a package for ${template.name_en} and tick any extra features you need.`}
          </p>
        </div>
      </div>

      {/* 1. Package Selector */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#121829]">
          {locale === "bn" ? "১. প্যাকেজ বেছে নিন" : "1. Select package"}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => {
            const selected = pkg.slug === selectedPkgSlug;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgSlug(pkg.slug)}
                className={cn(
                  "text-left rounded-2xl border p-5 transition-all cursor-pointer space-y-2.5 bg-white",
                  selected
                    ? "border-2 border-[#E8590C] ring-2 ring-[#E8590C]/15 shadow-sm"
                    : "border-[#e5e2db] hover:border-[#5A6175]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-extrabold text-[#121829]">
                    {locale === "bn" ? pkg.name_bn : pkg.name_en}
                  </span>
                  {pkg.is_highlighted ? (
                    <Badge variant="orange">{dict.pricing.popularTag}</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-[#5A6175]">
                  {locale === "bn" ? pkg.description_bn : pkg.description_en}
                </p>
                <div className="flex items-baseline justify-between pt-1">
                  <PriceTag amount={pkg.price} locale={locale} size="md" />
                  <span className="text-xs font-semibold text-[#5A6175]">
                    {formatNumber(pkg.delivery_days, locale)} {dict.common.days}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Upgrade Suggestion Banner */}
      {upgradeSuggestion ? (
        <Card className="bg-[#121829] text-white border-[#121829] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FF7A33]/20 text-[#FF7A33] flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-white">
                {locale === "bn"
                  ? `${upgradeSuggestion.package.name_bn}-এ আপগ্রেড করলে বেশি সুবিধা পাবেন!`
                  : `Upgrade to ${upgradeSuggestion.package.name_en} for better value!`}
              </p>
              <p className="text-xs text-white/75">
                {locale === "bn"
                  ? `আপনার বাছাই করা ফিচারগুলো এই প্যাকেজেই অন্তর্ভুক্ত${upgradeSuggestion.savings > 0 ? ` — সাশ্রয় হবে ${formatPrice(upgradeSuggestion.savings, locale)}` : ""}।`
                  : `Your selected add-ons are already included${upgradeSuggestion.savings > 0 ? ` — saving ${formatPrice(upgradeSuggestion.savings, locale)}` : ""}.`}
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setSelectedPkgSlug(upgradeSuggestion.package.slug)}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>
              {locale === "bn"
                ? `${upgradeSuggestion.package.name_bn} নিন`
                : `Switch to ${upgradeSuggestion.package.name_en}`}
            </span>
          </Button>
        </Card>
      ) : null}

      {/* 2. Features Checklist */}
      <section className="space-y-4">
        <h2 className="text-base font-extrabold text-[#121829]">
          {locale === "bn" ? "২. প্রয়োজনীয় ফিচার টিক দিন" : "2. Select add-on features"}
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          {groupedFeatures.map(([groupKey, list]) => (
            <Card key={groupKey} className="space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#5A6175] border-b border-[#e5e2db] pb-2">
                {dict.pricing.groups[groupKey] ?? groupKey}
              </h3>

              <div className="space-y-2.5">
                {list.map((feat) => {
                  const included = includedFeatureIds.has(feat.id);
                  const checked = included || selectedFeatureSlugs.includes(feat.slug);

                  return (
                    <label
                      key={feat.id}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors",
                        included
                          ? "bg-[#F5F3F0] border-[#e5e2db] cursor-default"
                          : checked
                            ? "bg-[#E8590C]/5 border-[#E8590C] cursor-pointer"
                            : "bg-white border-[#e5e2db] hover:border-[#5A6175] cursor-pointer"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={included}
                          onChange={() => toggleFeature(feat)}
                          className="mt-1 h-4 w-4 accent-[#E8590C]"
                        />
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-bold text-[#121829]">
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
                      </div>

                      <span className="shrink-0 text-xs font-bold">
                        {included ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {dict.pricing.includedText}
                          </span>
                        ) : feat.addon_price === 0 ? (
                          <span className="text-[#5A6175]">{dict.pricing.includedText}</span>
                        ) : (
                          <span className="text-[#121829]">
                            +{formatPrice(feat.addon_price, locale)}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Price Breakdown Card */}
      <Card className="bg-white space-y-2 max-w-lg">
        <h3 className="text-sm font-extrabold text-[#121829]">
          {locale === "bn" ? "মূল্যের হিসাব" : "Price breakdown"}
        </h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-[#5A6175]">
            <span>{locale === "bn" ? "প্যাকেজ মূল্য" : "Package"}</span>
            <span>{formatPrice(breakdown.packagePrice, locale)}</span>
          </div>
          <div className="flex justify-between text-[#5A6175]">
            <span>{locale === "bn" ? "অতিরিক্ত ফিচার" : "Add-ons"}</span>
            <span>{formatPrice(breakdown.addonsTotal, locale)}</span>
          </div>
          <div className="flex justify-between font-extrabold text-[#121829] pt-2 border-t border-[#e5e2db]">
            <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
            <span>{formatPrice(breakdown.total, locale)}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold text-[#E8590C]">
            <span>
              {locale === "bn"
                ? `অর্ডার কনফার্ম করতে অগ্রিম (${formatNumber(breakdown.advancePercent, locale)}%)`
                : `Advance due now (${breakdown.advancePercent}%)`}
            </span>
            <span>{formatPrice(breakdown.advanceAmount, locale)}</span>
          </div>
          <div className="flex justify-between text-xs text-[#5A6175]">
            <span>{locale === "bn" ? "ডেলিভারির পর বাকি" : "Due on delivery"}</span>
            <span>{formatPrice(breakdown.remainingAmount, locale)}</span>
          </div>
        </div>
      </Card>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#d6d3cb] bg-white/95 backdrop-blur px-4 py-3 shadow-[0_-8px_24px_rgba(18,24,41,0.08)]">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#5A6175]">
              {locale === "bn"
                ? `মোট ${formatPrice(breakdown.total, locale)} · অগ্রিম`
                : `Total ${formatPrice(breakdown.total, locale)} · Advance`}
            </p>
            <PriceTag amount={breakdown.advanceAmount} locale={locale} size="md" />
          </div>
          <Button variant="primary" onClick={handleContinue}>
            <span>{locale === "bn" ? "পরবর্তী: অর্ডার করুন" : "Next: place order"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

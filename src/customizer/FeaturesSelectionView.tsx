"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input, PriceTag } from "@/components/ui";
import type { PublicFeature, PublicPackage, PublicTemplate } from "@/lib/catalog";
import type { CustomizerState } from "./types";
import {
  calculateOrderPricing,
  findBetterPackageSuggestion,
  type CustomFeatureItem,
} from "@/lib/pricing";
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
    packages.find((p) => p.is_highlighted)?.slug ?? packages[0]?.slug ?? "pro"
  );
  const [selectedFeatureSlugs, setSelectedFeatureSlugs] = React.useState<string[]>([]);
  const [customFeatures, setCustomFeatures] = React.useState<CustomFeatureItem[]>([]);
  const [customTitle, setCustomTitle] = React.useState("");
  const [customDesc, setCustomDesc] = React.useState("");
  const [domainChoice, setDomainChoice] = React.useState<"need_domain" | "has_domain">("need_domain");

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
          customFeatures?: CustomFeatureItem[];
          domainChoice?: "need_domain" | "has_domain";
        };
        if (sel.templateSlug === template.slug) {
          if (sel.packageSlug) setSelectedPkgSlug(sel.packageSlug);
          (sel.featureSlugs ?? []).forEach((s) => initialSlugs.add(s));
          if (Array.isArray(sel.customFeatures)) setCustomFeatures(sel.customFeatures);
          if (sel.domainChoice === "has_domain" || sel.domainChoice === "need_domain") {
            setDomainChoice(sel.domainChoice);
          }
        }
      }

      // If fresh visitor with zero features picked yet, pre-pick top starter essentials cleanly
      if (initialSlugs.size === 0) {
        features.slice(0, 12).forEach((f) => initialSlugs.add(f.slug));
      }

      setSelectedFeatureSlugs(Array.from(initialSlugs));
    } catch {
      // Ignore storage errors
    }
  }, [template.slug, features]);

  const selectedPackage = packages.find((p) => p.slug === selectedPkgSlug) ?? packages[0];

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
            customFeaturesCount: customFeatures.length,
            domainChoice,
            advancePercent,
          })
        : {
            packagePrice: 0,
            domainFee: 0,
            catalogAddonsTotal: 0,
            customFeaturesTotal: 0,
            addonsTotal: 0,
            discountTotal: 0,
            total: 0,
            advancePercent,
            advanceAmount: 0,
            remainingAmount: 0,
            includedFeatureLimit: 20,
            customFeatureLimit: 0,
            usedCatalogCount: 0,
            excessCatalogCount: 0,
            usedCustomCount: 0,
            excessCustomCount: 0,
            chargedFeatureIds: [],
          },
    [selectedPackage, selectedFeatureIds, features, customFeatures.length, domainChoice, advancePercent]
  );

  const chargedSet = React.useMemo(
    () => new Set(breakdown.chargedFeatureIds),
    [breakdown.chargedFeatureIds]
  );

  const upgradeSuggestion = React.useMemo(
    () =>
      selectedPackage
        ? findBetterPackageSuggestion({
            currentPackage: selectedPackage,
            allPackages: packages,
            selectedFeatureIds,
            allFeatures: features,
            customFeaturesCount: customFeatures.length,
            domainChoice,
          })
        : null,
    [selectedPackage, packages, selectedFeatureIds, features, customFeatures.length, domainChoice]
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
    setSelectedFeatureSlugs((prev) =>
      prev.includes(feat.slug) ? prev.filter((s) => s !== feat.slug) : [...prev, feat.slug]
    );
  };

  const addCustomFeature = () => {
    const title = customTitle.trim();
    if (title.length < 2) return;
    if (customFeatures.length >= 20) return;
    setCustomFeatures((prev) => [...prev, { title, description: customDesc.trim() }]);
    setCustomTitle("");
    setCustomDesc("");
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
          customFeatures,
          domainChoice,
        })
      );
    } catch {
      // Ignore
    }
    router.push("/order");
  };

  const catalogQuotaPct =
    breakdown.includedFeatureLimit > 0
      ? Math.min(100, Math.round((breakdown.usedCatalogCount / breakdown.includedFeatureLimit) * 100))
      : 100;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-32 space-y-8">
      <div className="space-y-1.5">
        <Link
          href={`/customize/${template.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5A6175] hover:text-[#121829]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{locale === "bn" ? "কাস্টমাইজারে ফিরুন" : "Back to customizer"}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
          {locale === "bn" ? "প্যাকেজ, ডোমেইন ও ফিচার বেছে নিন" : "Choose package, domain & any features"}
        </h1>
        <p className="text-sm text-[#5A6175]">
          {locale === "bn"
            ? "যেকোনো প্যাকেজে আপনার পছন্দমতো ফিচার বেছে নিন। প্যাকেজের নির্ধারিত সংখ্যা পার হলে অতিরিক্ত ফিচারের চার্জ যোগ হবে।"
            : "Pick any catalog features freely up to your package quota. Selecting beyond the quota adds extra per-feature charges."}
        </p>
      </div>

      {/* 1. Package Selector */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#121829]">
          {locale === "bn" ? "১. প্যাকেজ ও ডোমেইন নির্বাচন করুন" : "1. Select package & domain"}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => {
            const selected = pkg.slug === selectedPkgSlug;
            const displayBasicWithDomain =
              !pkg.includes_domain && domainChoice === "need_domain"
                ? pkg.price + pkg.domain_addon_price
                : pkg.price;

            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgSlug(pkg.slug)}
                className={cn(
                  "text-left rounded-2xl border p-5 transition-all cursor-pointer space-y-3 bg-white flex flex-col justify-between",
                  selected
                    ? "border-2 border-[#E8590C] ring-2 ring-[#E8590C]/15 shadow-sm"
                    : "border-[#e5e2db] hover:border-[#5A6175]"
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-[#121829]">
                      {locale === "bn" ? pkg.name_bn : pkg.name_en}
                    </span>
                    {pkg.is_highlighted ? (
                      <Badge variant="orange">{dict.pricing.popularTag}</Badge>
                    ) : null}
                  </div>

                  <div className="flex items-baseline justify-between">
                    <PriceTag amount={displayBasicWithDomain} locale={locale} size="lg" />
                    <span className="text-xs font-mono font-bold text-[#5A6175]">
                      {formatNumber(pkg.delivery_days, locale)} {dict.common.days}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="rounded-md bg-[#121829]/5 px-2 py-0.5 text-[#121829]">
                      {pkg.included_feature_limit} {locale === "bn" ? "টি ফিচার ফ্রি" : "catalog features"}
                    </span>
                    {pkg.custom_feature_limit > 0 ? (
                      <span className="rounded-md bg-[#E8590C]/10 px-2 py-0.5 text-[#b84406]">
                        +{pkg.custom_feature_limit} {locale === "bn" ? "কাস্টম" : "custom own"}
                      </span>
                    ) : null}
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800 inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      {pkg.includes_domain
                        ? locale === "bn"
                          ? "ডোমেইন ফ্রি"
                          : "Domain Included"
                        : locale === "bn"
                          ? `ডোমেইন +${formatPrice(pkg.domain_addon_price, locale)}`
                          : `Domain +${formatPrice(pkg.domain_addon_price, locale)}`}
                    </span>
                    {pkg.after_service_months > 0 ? (
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-800 inline-flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        {pkg.after_service_months}{" "}
                        {locale === "bn" ? "মাস আফটার-সার্ভিস" : "mo service"}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-[#5A6175]">
                    {locale === "bn" ? pkg.description_bn : pkg.description_en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Domain Choice Toggle (Crucial for Basic ৳3,999 vs ৳4,999) */}
        {selectedPackage && !selectedPackage.includes_domain ? (
          <Card className="bg-white border-[#e5e2db] flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-extrabold text-[#121829]">
                {locale === "bn"
                  ? "ডোমেইন (.com / .com.bd) অপশন — বেসিক প্যাকেজ"
                  : "Domain Option for Basic Package"}
              </p>
              <p className="text-xs text-[#5A6175]">
                {locale === "bn"
                  ? "ডোমেইন ছাড়া ৩,৯৯৯৳ অথবা আমাদের থেকে নতুন ডোমেইনসহ ৪,৯৯৯৳ (চেকআউটে ডিসকাউন্ট কুপন ব্যবহার করতে পারবেন)।"
                  : "৳3,999 without domain or ৳4,999 with custom domain (+৳1,000, coupon eligible at checkout)."}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDomainChoice("has_domain")}
                className={cn(
                  "min-h-[40px] rounded-xl px-3.5 text-xs font-bold border cursor-pointer transition-colors",
                  domainChoice === "has_domain"
                    ? "bg-[#121829] text-white border-[#121829]"
                    : "bg-[#F5F3F0] text-[#121829] border-[#d6d3cb]"
                )}
              >
                {locale === "bn" ? "ডোমেইন ছাড়া (৳৩,৯৯৯)" : "No Domain (৳3,999)"}
              </button>
              <button
                type="button"
                onClick={() => setDomainChoice("need_domain")}
                className={cn(
                  "min-h-[40px] rounded-xl px-3.5 text-xs font-bold border cursor-pointer transition-colors",
                  domainChoice === "need_domain"
                    ? "bg-[#E8590C] text-white border-[#E8590C]"
                    : "bg-[#F5F3F0] text-[#121829] border-[#d6d3cb]"
                )}
              >
                {locale === "bn" ? "ডোমেইনসহ (৳৪,৯৯৯)" : "With Domain (৳4,999)"}
              </button>
            </div>
          </Card>
        ) : null}
      </section>

      {/* Upgrade Suggestion Banner */}
      {upgradeSuggestion ? (
        <Card className="bg-[#121829] text-white border-[#121829] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FF7A30]/20 text-[#FF7A30] flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-white">
                {locale === "bn"
                  ? `${upgradeSuggestion.package.name_bn}-এ আপগ্রেড করলে বেশি ফিচার ও ডোমেইন পাবেন!`
                  : `Upgrade to ${upgradeSuggestion.package.name_en} for better value!`}
              </p>
              <p className="text-xs text-white/75">
                {locale === "bn"
                  ? `বাছাই করা ফিচার ও ডোমেইনসহ সাশ্রয় হবে ${formatPrice(upgradeSuggestion.savings, locale)}।`
                  : `Includes higher feature & custom-feature quota — saving ${formatPrice(upgradeSuggestion.savings, locale)}.`}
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

      {/* Live Feature Quota Bar */}
      <Card className="bg-white space-y-3 border-[#e5e2db]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#121829]">
              {locale === "bn" ? "২. যেকোনো ফিচার বেছে নিন (কোটা সিস্টেম)" : "2. Pick any features from catalog"}
            </h2>
            <p className="text-xs text-[#5A6175]">
              {locale === "bn"
                ? `আপনার প্যাকেজে যেকোনো ${formatNumber(breakdown.includedFeatureLimit, locale)}টি ফিচার সম্পূর্ণ ফ্রি। এরপর প্রতি বাড়তি ফিচারের চার্জ প্রযোজ্য হবে।`
                : `Pick any ${breakdown.includedFeatureLimit} features free in your package. Additional features beyond ${breakdown.includedFeatureLimit} add extra charge.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={breakdown.excessCatalogCount > 0 ? "orange" : "success"}>
              {breakdown.usedCatalogCount} / {breakdown.includedFeatureLimit}{" "}
              {locale === "bn" ? "ব্যবহৃত" : "used"}
            </Badge>
            {breakdown.excessCatalogCount > 0 ? (
              <Badge variant="navy">
                +{breakdown.excessCatalogCount} {locale === "bn" ? "বাড়তি" : "extra"} (
                {formatPrice(breakdown.catalogAddonsTotal, locale)})
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F5F3F0] overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-300",
              breakdown.excessCatalogCount > 0 ? "bg-[#E8590C]" : "bg-emerald-600"
            )}
            style={{ width: `${catalogQuotaPct}%` }}
          />
        </div>
      </Card>

      {/* Catalog Features Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {groupedFeatures.map(([groupKey, list]) => (
          <Card key={groupKey} className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#5A6175] border-b border-[#e5e2db] pb-2">
              {dict.pricing.groups[groupKey] ?? groupKey}
            </h3>

            <div className="space-y-2.5">
              {list.map((feat) => {
                const checked = selectedFeatureSlugs.includes(feat.slug);
                const isOverageCharged = checked && chargedSet.has(feat.id);
                const feeIfOverage =
                  feat.addon_price > 0
                    ? feat.addon_price
                    : selectedPackage?.extra_feature_price ?? 300;

                return (
                  <label
                    key={feat.id}
                    className={cn(
                      "flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors cursor-pointer",
                      isOverageCharged
                        ? "bg-amber-50/70 border-[#E8590C]"
                        : checked
                          ? "bg-emerald-50/50 border-emerald-600/50"
                          : "bg-white border-[#e5e2db] hover:border-[#5A6175]"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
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

                    <span className="shrink-0 text-xs font-bold font-mono">
                      {isOverageCharged ? (
                        <span className="text-[#E8590C]">+{formatPrice(feeIfOverage, locale)}</span>
                      ) : checked ? (
                        <span className="text-emerald-700">
                          {locale === "bn" ? "কোটা ফ্রি ✓" : "In quota ✓"}
                        </span>
                      ) : breakdown.usedCatalogCount >= breakdown.includedFeatureLimit ? (
                        <span className="text-[#5A6175]">+{formatPrice(feeIfOverage, locale)}</span>
                      ) : (
                        <span className="text-[#5A6175]">
                          {locale === "bn" ? "ফ্রি কোটা" : "Quota"}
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

      {/* 3. Customer's Own Custom Features */}
      <Card className="space-y-4 border-[#121829]/15 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#121829]">
              {locale === "bn"
                ? "৩. কাস্টমারের নিজস্ব কাস্টম ফিচার যোগ করুন"
                : "3. Add your own custom features"}
            </h2>
            <p className="text-xs text-[#5A6175]">
              {breakdown.customFeatureLimit > 0
                ? locale === "bn"
                  ? `আপনার প্যাকেজে ${formatNumber(breakdown.customFeatureLimit, locale)}টি নিজস্ব ফিচার ফ্রি (এর বেশি হলে প্রতিটির চার্জ ${formatPrice(selectedPackage?.custom_feature_price ?? 400, locale)})।`
                  : `Your package includes ${breakdown.customFeatureLimit} custom features free (+${formatPrice(selectedPackage?.custom_feature_price ?? 400, locale)} each beyond limit).`
                : locale === "bn"
                  ? `বেসিক প্যাকেজে নিজস্ব কাস্টম ফিচার ফ্রি নেই — প্রতি কাস্টম ফিচারে +${formatPrice(selectedPackage?.custom_feature_price ?? 500, locale)} যোগ হবে (প্রো/আল্ট্রাতে ফ্রি কোটা পাবেন)।`
                  : `Basic has 0 free custom features (+${formatPrice(selectedPackage?.custom_feature_price ?? 500, locale)} each; Pro includes 5 & Ultra includes 10).`}
            </p>
          </div>
          <Badge variant={breakdown.excessCustomCount > 0 ? "orange" : "navy"}>
            {breakdown.usedCustomCount} / {breakdown.customFeatureLimit}{" "}
            {locale === "bn" ? "কাস্টম ফিচার" : "custom used"}
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-5">
            <Input
              label={locale === "bn" ? "কাস্টম ফিচারের নাম" : "Custom feature title"}
              placeholder={
                locale === "bn" ? "যেমন: প্রি-অর্ডার ডিপোজিট সিস্টেম" : "e.g. Pre-order weight calculator"
              }
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
            />
          </div>
          <div className="sm:col-span-5">
            <Input
              label={locale === "bn" ? "কীভাবে কাজ করবে (সংক্ষেপে)" : "How it should work (optional)"}
              placeholder={locale === "bn" ? "ক্রেতারা কীভাবে ব্যবহার করবেন..." : "Short details..."}
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button variant="dark" fullWidth type="button" onClick={addCustomFeature}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{locale === "bn" ? "যোগ করুন" : "Add"}</span>
            </Button>
          </div>
        </div>

        {customFeatures.length > 0 ? (
          <div className="space-y-2 pt-2">
            {customFeatures.map((cf, idx) => {
              const isCharged = idx >= breakdown.customFeatureLimit;
              return (
                <div
                  key={`${cf.title}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e2db] bg-[#faf9f6] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#121829] truncate">
                      {idx + 1}. {cf.title}
                    </p>
                    {cf.description ? (
                      <p className="text-xs text-[#5A6175] truncate">{cf.description}</p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs font-bold">
                      {isCharged ? (
                        <span className="text-[#E8590C]">
                          +{formatPrice(selectedPackage?.custom_feature_price ?? 500, locale)}
                        </span>
                      ) : (
                        <span className="text-emerald-700">
                          {locale === "bn" ? "ফ্রি কোটা" : "Included"}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFeatures((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove custom feature"
                      className="text-red-600 hover:text-red-800 cursor-pointer p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </Card>

      {/* Price Breakdown Card */}
      <Card className="bg-white space-y-2 max-w-lg">
        <h3 className="text-sm font-extrabold text-[#121829]">
          {locale === "bn" ? "মূল্যের হিসাব" : "Price breakdown"}
        </h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-[#5A6175]">
            <span>{locale === "bn" ? "প্যাকেজ মূল্য" : "Package base"}</span>
            <span>{formatPrice(breakdown.packagePrice, locale)}</span>
          </div>
          <div className="flex justify-between text-[#5A6175]">
            <span>{locale === "bn" ? "ডোমেইন রেজিস্ট্রেশন" : "Custom domain"}</span>
            <span>
              {breakdown.domainFee > 0
                ? formatPrice(breakdown.domainFee, locale)
                : selectedPackage?.includes_domain
                  ? locale === "bn"
                    ? "ফ্রি (অন্তর্ভুক্ত)"
                    : "Included"
                  : formatPrice(0, locale)}
            </span>
          </div>
          <div className="flex justify-between text-[#5A6175]">
            <span>
              {locale === "bn"
                ? `বাড়তি ফিচার ওভারএজ (${breakdown.excessCatalogCount + breakdown.excessCustomCount}টি)`
                : `Extra features overage (${breakdown.excessCatalogCount + breakdown.excessCustomCount})`}
            </span>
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
            <span>{locale === "bn" ? "পরবর্তী: ডোমেইন ও পেমেন্ট" : "Next: Domain & Payment"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

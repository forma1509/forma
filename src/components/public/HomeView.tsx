"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe,
  Layers,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Card, PriceTag, Reveal } from "@/components/ui";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { EXTRA_FLEXIBLE_NICHES } from "@/templates/demoCatalog";
import { HERO_COLOR_OPTIONS, HeroShowcase } from "./HeroShowcase";
import { DomainChecker } from "./DomainChecker";
import { TemplateQuickPreviewModal } from "./TemplateQuickPreviewModal";
import type {
  PublicFaq,
  PublicFeature,
  PublicPackage,
  PublicReview,
  PublicTemplate,
} from "@/lib/catalog";
import type { PublicSiteSettings } from "@/lib/settings";
import { formatNumber } from "@/i18n/format";
import { trackContactClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface HomeViewProps {
  settings: PublicSiteSettings;
  templates: PublicTemplate[];
  packages: PublicPackage[];
  features: PublicFeature[];
  faqs: PublicFaq[];
  reviews: PublicReview[];
}

export function HomeView({
  settings,
  templates,
  packages,
  features,
  faqs,
  reviews,
}: HomeViewProps) {
  const { locale, dict } = useLanguage();
  const [selectedType, setSelectedType] = React.useState<string>("all");
  const [showAllTemplates, setShowAllTemplates] = React.useState(false);
  const [openFaqId, setOpenFaqId] = React.useState<string | null>(faqs[0]?.id ?? null);
  const [compareMode, setCompareMode] = React.useState<"after" | "before">("after");
  const [heroIndex, setHeroIndex] = React.useState(0);
  const [heroColorIndex, setHeroColorIndex] = React.useState(0);
  const [customShopName, setCustomShopName] = React.useState("");
  const [customNicheQuery, setCustomNicheQuery] = React.useState("");
  const [demoDeliveryZone, setDemoDeliveryZone] = React.useState<"dhaka" | "outside">("dhaka");
  const [previewTemplate, setPreviewTemplate] = React.useState<PublicTemplate | null>(null);

  const featureById = React.useMemo(
    () => new Map(features.map((f) => [f.id, f])),
    [features]
  );

  const shopTypes = React.useMemo(
    () => Array.from(new Set(templates.map((t) => t.shop_type))),
    [templates]
  );

  const filteredTemplates = React.useMemo(() => {
    return selectedType === "all"
      ? templates
      : templates.filter((t) => t.shop_type === selectedType);
  }, [selectedType, templates]);

  const showcaseTemplates = React.useMemo(() => {
    if (showAllTemplates || selectedType !== "all") return filteredTemplates;
    return filteredTemplates.slice(0, 6);
  }, [filteredTemplates, showAllTemplates, selectedType]);

  const activeHeroTemplate = templates.slice(0, 14)[heroIndex] ?? templates[0];
  const activeColor = HERO_COLOR_OPTIONS[heroColorIndex] ?? HERO_COLOR_OPTIONS[0];
  const heroCustomizeParams = new URLSearchParams();
  if (customShopName.trim()) heroCustomizeParams.set("shopName", customShopName.trim());
  heroCustomizeParams.set("accent", activeColor.accent);
  heroCustomizeParams.set("primary", activeColor.primary);
  const heroCustomizeHref = activeHeroTemplate
    ? `/customize/${activeHeroTemplate.slug}?${heroCustomizeParams.toString()}`
    : "/templates";

  const includeIcons = [ShoppingBag, Wallet, Truck, Smartphone];
  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, "");

  const capabilities =
    locale === "bn"
      ? [
          "বিকাশ ও নগদ TrxID অটো-ভেরিফাই",
          "ঢাকার ভেতরে ও বাইরে ডেলিভারি জোন",
          "Meta Pixel + Server CAPI",
          "Steadfast & Pathao রেডি",
          "৩–৭ দিনে পূর্ণাঙ্গ সাইট লাইভ",
          "১০০% ডোমেইন মালিকানা",
        ]
      : [
          "bKash & Nagad TrxID Automated",
          "Dhaka & Nationwide Delivery Zones",
          "Meta Pixel + Server CAPI",
          "Steadfast & Pathao Ready",
          "3–7 Day Custom Launch",
          "Zero Monthly SaaS Fee",
        ];

  return (
    <>
      {previewTemplate ? (
        <TemplateQuickPreviewModal
          template={previewTemplate}
          locale={locale}
          onClose={() => setPreviewTemplate(null)}
        />
      ) : null}

      {/* 1. Centered Editorial Studio Canopy + Wide Floating Stage */}
      <section className="relative overflow-hidden border-b border-slate-200/75 forma-calm-mesh">
        <div
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-sky-400/14 blur-3xl animate-forma-aurora"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-24 right-1/5 h-80 w-80 rounded-full bg-teal-400/12 blur-3xl animate-forma-aurora"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20 space-y-10 sm:space-y-12">
          {/* Centered Calm Typography & Unified Command Bar */}
          <div className="mx-auto max-w-3xl text-center space-y-5 animate-forma-enter">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" aria-hidden="true" />
              <span>{dict.hero.badge}</span>
            </div>

            <h1 className="text-4xl sm:text-[54px] font-extrabold tracking-tight text-[#0F172A] leading-[1.06]">
              {locale === "bn" ? (
                <>
                  আপনার ফেসবুক পেজ থেকে{" "}
                  <span className="bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0D9488] bg-clip-text text-transparent">
                    নিজস্ব ব্র্যান্ড
                  </span>{" "}
                  ওয়েবসাইটে রূপান্তর করুন
                </>
              ) : (
                <>
                  Your Facebook brand, elevated into a{" "}
                  <span className="bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0D9488] bg-clip-text text-transparent">
                    24/7 custom store
                  </span>
                </>
              )}
            </h1>

            <p className="mx-auto max-w-2xl text-sm sm:text-lg text-slate-500 leading-relaxed">
              {dict.hero.subtitle}
            </p>

            {/* Unified Floating Glass Command Bar */}
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200/90 bg-white/85 backdrop-blur-xl p-2 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.14)]">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1 flex items-center">
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-sky-600"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-shop-name"
                    type="text"
                    value={customShopName}
                    onChange={(e) => setCustomShopName(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "আপনার শপের নাম লিখুন (যেমন: রূপসী বুটিক)"
                        : "Enter your shop name to preview live (e.g. Aarong Crafts)"
                    }
                    aria-label="Shop name preview input"
                    className="min-h-[44px] w-full rounded-xl bg-transparent pl-10 pr-3 text-sm font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href="#domain-checker"
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 text-xs font-bold text-slate-700 hover:bg-white hover:border-sky-300 hover:text-sky-700 transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                    <span>{locale === "bn" ? "ডোমেইন চেক" : "Check Domain"}</span>
                  </Link>
                  <Link
                    href={heroCustomizeHref}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-all shadow-xs active:scale-[0.98]"
                  >
                    <span>{locale === "bn" ? "কাস্টমাইজ করুন" : "Launch Studio"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Quiet Open Specs Row (No Heavy Boxes) */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" aria-hidden="true" />
                {locale === "bn" ? "১৪+ ইন্ডাস্ট্রি টেমপ্লেট" : "14+ Flexible Niches"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
                {locale === "bn" ? "৩–৭ দিনে লাইভ ডেলিভারি" : "3–7 Day Custom Launch"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
                {locale === "bn" ? "শুরু ৳৩,৯৯৯ (মাসিক ফি নেই)" : "From ৳3,999 · Zero Monthly Fee"}
              </span>
            </div>
          </div>

          {/* Wide Architectural Interactive Studio Stage */}
          <HeroShowcase
            templates={templates}
            locale={locale}
            shopTypeLabels={dict.templates.shopTypes}
            startingFromLabel={dict.common.startingFrom}
            customizeLabel={dict.templates.customizeCta}
            customShopName={customShopName}
            activeIndex={heroIndex}
            onSelectIndex={setHeroIndex}
            colorIndex={heroColorIndex}
            onSelectColor={setHeroColorIndex}
          />
        </div>
      </section>

      {/* Airy Translucent Capability Stream */}
      <div className="border-b border-slate-200/70 bg-white/75 backdrop-blur-sm overflow-hidden py-3">
        <div className="animate-forma-marquee">
          {[...capabilities, ...capabilities].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-3 px-6 text-xs font-semibold tracking-wide text-slate-600 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. Real-Time Client Domain Availability Checker */}
      <DomainChecker variant="section" initialQuery={customShopName} />

      {/* 3. Curated Storefront Collection */}
      <section id="templates-showcase" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-18 space-y-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.templates.badge}</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
                {locale === "bn" ? (
                  <>
                    আসল ওয়েবসাইট <span className="text-[#0284C7]">টেমপ্লেট</span> — আপনার ব্র্যান্ডের মতো সাজান
                  </>
                ) : (
                  <>
                    Curated <span className="text-[#0284C7]">storefront layouts</span> crafted for trust
                  </>
                )}
              </h2>
              <p className="text-sm sm:text-base text-slate-500">{dict.templates.subtitle}</p>
            </div>
            <Link
              href="/templates"
              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0284C7] hover:underline shrink-0"
            >
              <span>{dict.templates.viewAll}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {/* Quiet Frosted Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100/75 p-1.5 border border-slate-200/70">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "min-h-[34px] rounded-xl px-3.5 text-xs font-bold cursor-pointer transition-all",
              selectedType === "all"
                ? "bg-white text-[#0F172A] shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-600 hover:text-[#0F172A]"
            )}
          >
            {dict.templates.allTypes} ({templates.length})
          </button>
          {shopTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={cn(
                "min-h-[34px] rounded-xl px-3.5 text-xs font-bold cursor-pointer transition-all",
                selectedType === type
                  ? "bg-white text-[#0F172A] shadow-2xs ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-[#0F172A]"
              )}
            >
              {dict.templates.shopTypes[type] ?? type}
            </button>
          ))}
        </div>

        {/* Clean Elevated Gallery Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseTemplates.map((template) => (
            <div
              key={template.id}
              className="group rounded-3xl border border-slate-200/80 bg-white overflow-hidden flex flex-col h-full shadow-[0_10px_30px_-15px_rgba(15,23,42,0.06)] hover:shadow-[0_24px_50px_-20px_rgba(15,23,42,0.14)] hover:-translate-y-1 transition-all duration-300"
            >
              <button
                type="button"
                onClick={() => setPreviewTemplate(template)}
                className="block w-full text-left p-3.5 bg-gradient-to-b from-slate-50 to-slate-100/70 border-b border-slate-200/70 cursor-pointer"
                aria-label={`Live preview ${locale === "bn" ? template.name_bn : template.name_en}`}
              >
                <DeviceFrame
                  mode="browser"
                  urlLabel={`${template.slug.split("-")[0]}.com`}
                  className="shadow-2xs group-hover:shadow-md transition-shadow"
                >
                  <div className="p-1.5 bg-[#F8FAFC]">
                    <TemplatePreview template={template} locale={locale} mode="thumbnail" />
                  </div>
                </DeviceFrame>
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700">
                      {dict.templates.shopTypes[template.shop_type] ?? template.shop_type}
                    </span>
                    {template.is_featured ? (
                      <span className="rounded-full bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 text-[10px] font-bold text-sky-800">
                        {dict.templates.popularBadge}
                      </span>
                    ) : template.is_new ? (
                      <span className="rounded-full bg-teal-50 border border-teal-200/70 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                        {dict.templates.newBadge}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F172A]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                    {locale === "bn" ? template.description_bn : template.description_en}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <PriceTag
                    amount={template.base_price}
                    locale={locale}
                    prefix={dict.common.startingFrom}
                    size="sm"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(template)}
                      className="min-h-[36px] inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {locale === "bn" ? "প্রিভিউ" : "Preview"}
                    </button>
                    <Link
                      href={`/customize/${template.slug}`}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                    >
                      <span>{dict.templates.customizeCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedType === "all" && filteredTemplates.length > 6 ? (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setShowAllTemplates((prev) => !prev)}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-xs sm:text-sm font-bold text-[#0F172A] shadow-2xs hover:border-sky-300 hover:text-sky-700 transition cursor-pointer"
            >
              <span>
                {showAllTemplates
                  ? locale === "bn"
                    ? "কম দেখুন"
                    : "Show top 6 storefronts"
                  : locale === "bn"
                    ? `সব ${filteredTemplates.length}টি টেমপ্লেট দেখুন`
                    : `Show all ${filteredTemplates.length} storefronts`}
              </span>
              <ChevronDown
                className={cn("h-4 w-4 transition-transform", showAllTemplates && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : null}

        {/* Calm Frosted Custom Business Launcher */}
        <Reveal>
          <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-sky-50/50 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {locale === "bn"
                      ? "আপনার ব্যবসার ধরন ভিন্ন? সমস্যা নেই"
                      : "Selling something unique? Every template adapts 100%"}
                  </span>
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  {locale === "bn"
                    ? "অতিরিক্ত নিশ অথবা নিজের ব্যবসার নাম লিখে স্টোর শুরু করুন"
                    : "Pick an extra niche or enter any business category"}
                </h3>
              </div>

              <div className="flex items-center gap-2 min-w-0 sm:min-w-[340px]">
                <input
                  type="text"
                  value={customNicheQuery}
                  onChange={(e) => setCustomNicheQuery(e.target.value)}
                  placeholder={
                    locale === "bn"
                      ? "যেমন: পারফিউম, ঘড়ি, ফার্নিচার, বুকশপ..."
                      : "e.g. Perfumes, Furniture, Pet Shop..."
                  }
                  className="min-h-[42px] flex-1 rounded-xl bg-white border border-slate-200 px-3.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                <Link
                  href={`/customize/${templates[0]?.slug ?? "fashion-clothing"}?shopName=${encodeURIComponent(
                    customNicheQuery.trim() || "My Custom Brand"
                  )}`}
                  className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                >
                  <span>{locale === "bn" ? "শুরু করুন" : "Build it"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {EXTRA_FLEXIBLE_NICHES.map((niche) => {
                const params = new URLSearchParams({
                  shopName: locale === "bn" ? niche.sampleShopBn : niche.sampleShopEn,
                  primary: niche.primary,
                  accent: niche.accent,
                });
                return (
                  <Link
                    key={niche.id}
                    href={`/customize/${niche.baseTemplateSlug}?${params.toString()}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white hover:border-sky-300 border border-slate-200/90 px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors shadow-2xs"
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: niche.accent }}
                      aria-hidden="true"
                    />
                    <span>{locale === "bn" ? niche.labelBn : niche.labelEn}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 4. Interactive Architecture Bento: Why Upgrade + Live BD Checkout */}
      <section className="border-y border-slate-200/75 bg-gradient-to-b from-white via-[#F4F8FC] to-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Calm Comparison Bento */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                    {locale === "bn" ? "কেন নিজের ওয়েবসাইট?" : "Workflow Shift"}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                    {locale === "bn"
                      ? "ইনবক্সের ঝামেলা বনাম অটো-অর্ডার স্টোর"
                      : "Manual inbox replies vs. automated checkout"}
                  </h2>
                </div>

                <div className="inline-flex rounded-full bg-slate-100 p-1 border border-slate-200/70 self-start">
                  <button
                    type="button"
                    onClick={() => setCompareMode("before")}
                    className={cn(
                      "min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-all cursor-pointer",
                      compareMode === "before"
                        ? "bg-white text-[#0F172A] shadow-2xs"
                        : "text-slate-500 hover:text-[#0F172A]"
                    )}
                  >
                    {locale === "bn" ? "আগে: ইনবক্স" : "Inbox only"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode("after")}
                    className={cn(
                      "min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-all cursor-pointer",
                      compareMode === "after"
                        ? "bg-[#0F172A] text-white shadow-2xs"
                        : "text-slate-500 hover:text-[#0F172A]"
                    )}
                  >
                    {locale === "bn" ? "Forma স্টোর" : "Forma Store"}
                  </button>
                </div>
              </div>

              {compareMode === "before" ? (
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {[
                    {
                      titleBn: "“দাম কত?” বারবার উত্তর",
                      titleEn: "Manual price replies",
                      bodyBn: "প্রতিটি ক্রেতাকে আলাদা করে ছবি ও দাম পাঠাতে সময় নষ্ট হয়।",
                      bodyEn: "Hours lost repeating prices, sizes, and courier charges in chat.",
                    },
                    {
                      titleBn: "অর্ডার হারিয়ে যাওয়া",
                      titleEn: "Buried addresses",
                      bodyBn: "ইনবক্সের ভিড়ে ঠিকানা বা ফোন নম্বর হারিয়ে যায়।",
                      bodyEn: "Phone numbers and delivery notes get lost across message threads.",
                    },
                    {
                      titleBn: "অ্যাডে কম কনভার্শন",
                      titleEn: "Blind Meta Ads",
                      bodyBn: "ফেসবুক পিক্সেল সরাসরি অর্ডার ট্র্যাক করতে পারে না।",
                      bodyEn: "No server-verified Purchase signals for Facebook ad optimization.",
                    },
                  ].map((item) => (
                    <div key={item.titleEn} className="rounded-2xl bg-slate-50 border border-slate-200/75 p-4 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {locale === "bn" ? item.bodyBn : item.bodyEn}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {[
                    {
                      titleBn: "২৪/৭ অটোমেটিক অর্ডার",
                      titleEn: "24/7 self-serve orders",
                      bodyBn: "ক্রেতা নিজেই ছবি, দাম ও স্টক দেখে ১ মিনিটে অর্ডার করেন।",
                      bodyEn: "Shoppers browse stock, pick variants, and check out in seconds.",
                    },
                    {
                      titleBn: "বিকাশ/নগদ ও ডেলিভারি জোন",
                      titleEn: "bKash + Zone pricing",
                      bodyBn: "ঢাকার ভেতরে/বাইরে চার্জ ও TrxID অটোমেটিক সেভ হয়।",
                      bodyEn: "Dhaka/outside courier rates & TrxID proofs verified cleanly.",
                    },
                    {
                      titleBn: "পিক্সেল ও CAPI ট্র্যাকিং",
                      titleEn: "Pixel + Server CAPI",
                      bodyBn: "ফেসবুক অ্যাডের প্রতিটি অর্ডার ট্র্যাক হয়ে বিক্রি বাড়ায়।",
                      bodyEn: "Deduplicated Purchase signals feed back directly to Meta Ads.",
                    },
                  ].map((item) => (
                    <div key={item.titleEn} className="rounded-2xl bg-sky-50/55 border border-sky-200/70 p-4 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                        <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {locale === "bn" ? item.bodyBn : item.bodyEn}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Calm Frosted BD Checkout Simulator Bento */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  <span>{locale === "bn" ? "লাইভ চেকআউট প্রিভিউ" : "Interactive Checkout Flow"}</span>
                </span>
                <span className="rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 px-2.5 py-0.5 text-[10px] font-mono font-bold">
                  CAPI: Purchase ৳{demoDeliveryZone === "dhaka" ? "2,520" : "2,580"}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-semibold">
                    {locale === "bn" ? "ডেলিভারি এরিয়া" : "Delivery Region"}
                  </span>
                  <span className="font-mono text-[#0F172A] font-bold">
                    {demoDeliveryZone === "dhaka" ? "৳70" : "৳130"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoDeliveryZone("dhaka")}
                    className={cn(
                      "rounded-xl py-2 px-3 text-xs font-bold cursor-pointer transition-all border",
                      demoDeliveryZone === "dhaka"
                        ? "bg-[#0F172A] border-[#0F172A] text-white shadow-2xs"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    {locale === "bn" ? "ঢাকার ভেতরে (৳৭০)" : "Inside Dhaka (৳70)"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoDeliveryZone("outside")}
                    className={cn(
                      "rounded-xl py-2 px-3 text-xs font-bold cursor-pointer transition-all border",
                      demoDeliveryZone === "outside"
                        ? "bg-[#0F172A] border-[#0F172A] text-white shadow-2xs"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    {locale === "bn" ? "ঢাকার বাইরে (৳১৩০)" : "Outside Dhaka (৳130)"}
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70 text-xs">
                  <span className="text-slate-500 font-medium">
                    {locale === "bn" ? "মোট বিল (বিকাশ / COD)" : "Order Total (bKash / COD)"}
                  </span>
                  <span className="font-mono text-base font-extrabold text-[#0284C7]">
                    ৳{demoDeliveryZone === "dhaka" ? "2,520" : "2,580"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  <span>{locale === "bn" ? "স্লো মোবাইলেও সুপার ফাস্ট" : "Sub-second 4G mobile loads"}</span>
                </span>
                <span className="font-mono font-semibold text-sky-700">100% Automated</span>
              </div>
            </div>
          </div>

          {/* 3-Step Timeline + Built-in Stack */}
          <div id="how-it-works" className="grid gap-6 lg:grid-cols-12 pt-4">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  {dict.howItWorks.badge}
                </span>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">{dict.howItWorks.title}</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {dict.howItWorks.steps.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-2.5 shadow-2xs"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/70 font-mono text-xs font-extrabold text-sky-700">
                      {item.step}
                    </span>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">{item.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  {dict.includes.badge}
                </span>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">{dict.includes.title}</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {dict.includes.items.map((item, idx) => {
                  const Icon = includeIcons[idx] ?? Check;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-1.5 shadow-2xs"
                    >
                      <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">{item.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{item.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Calm Transparent Packages */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-18 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              {dict.pricing.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              {dict.pricing.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-500">{dict.pricing.subtitle}</p>
          </div>
          <Link href="/pricing" className="text-xs sm:text-sm font-bold text-[#0284C7] hover:underline">
            {locale === "bn" ? "সব প্যাকেজ ও অ্যাড-অন দেখুন →" : "Compare full pricing & add-ons →"}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg, idx) => (
            <Reveal key={pkg.id} delayMs={idx * 60}>
              <Card
                interactive
                className={cn(
                  "h-full flex flex-col justify-between space-y-6 rounded-3xl p-6 bg-white border border-slate-200/90 shadow-xs",
                  pkg.is_highlighted &&
                    "border-t-4 border-t-[#0284C7] shadow-[0_22px_60px_-24px_rgba(2,132,199,0.22)]"
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-[#0F172A]">
                      {locale === "bn" ? pkg.name_bn : pkg.name_en}
                    </h3>
                    {pkg.is_highlighted ? (
                      <span className="rounded-full bg-sky-50 border border-sky-200 px-3 py-0.5 text-[11px] font-bold text-sky-800">
                        {dict.pricing.popularTag}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {locale === "bn" ? pkg.description_bn : pkg.description_en}
                  </p>
                  <div className="pt-1">
                    <PriceTag amount={pkg.price} locale={locale} size="lg" />
                    <p className="mt-1.5 text-xs font-bold text-sky-700">
                      {pkg.includes_domain
                        ? locale === "bn"
                          ? `ডোমেইন ফ্রি + ${pkg.after_service_months} মাস ফ্রি সার্ভিস`
                          : `Domain included + ${pkg.after_service_months} months service`
                        : locale === "bn"
                          ? `ডোমেইন ছাড়া (ডোমেইনসহ ৳৪,৯৯৯)`
                          : `Without domain (৳4,999 with domain)`}
                    </p>
                    <p className="mt-1 font-mono text-[11px] font-medium text-slate-500">
                      {pkg.included_feature_limit}{" "}
                      {locale === "bn" ? "টি ফিচার" : "features"}
                      {pkg.custom_feature_limit > 0
                        ? ` + ${pkg.custom_feature_limit} ${locale === "bn" ? "কাস্টম" : "custom"}`
                        : ""}{" "}
                      · {formatNumber(pkg.delivery_days, locale)} {dict.common.days}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-700">
                    {pkg.featureIds.slice(0, 6).map((fid) => {
                      const feat = featureById.get(fid);
                      if (!feat) return null;
                      return (
                        <li key={fid} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{locale === "bn" ? feat.name_bn : feat.name_en}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Link
                  href="/templates"
                  className={cn(
                    "min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 text-xs sm:text-sm font-bold transition-colors",
                    pkg.is_highlighted
                      ? "bg-[#0284C7] text-white hover:bg-[#0369A1]"
                      : "bg-[#0F172A] text-white hover:bg-slate-800"
                  )}
                >
                  {dict.pricing.choosePackage}
                </Link>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. Client Reviews (If Published) */}
      {reviews.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-12 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              {dict.reviews.badge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              {dict.reviews.title}
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl bg-white border border-slate-200/80 p-6 space-y-3 shadow-2xs"
              >
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {locale === "bn" ? rev.body_bn : rev.body_en}
                </p>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-sm font-bold text-[#0F172A]">{rev.name}</p>
                  <p className="text-xs text-slate-500">{rev.business}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 7. Hairline Editorial FAQ & Studio Concierge */}
      <section className="border-t border-slate-200/75 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                {dict.faq.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {dict.faq.title}
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                {dict.contactStrip.subtitle}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-[#F4F7FB] p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#0F172A]">{dict.contactStrip.title}</h3>
              <div className="flex flex-wrap gap-2">
                {cleanWa ? (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackContactClick("whatsapp")}
                    className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.contactStrip.whatsappBtn}</span>
                  </a>
                ) : null}
                {settings.messengerUrl ? (
                  <a
                    href={settings.messengerUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackContactClick("messenger")}
                    className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#0F172A] hover:border-sky-300 transition-colors"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.contactStrip.messengerBtn}</span>
                  </a>
                ) : null}
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  onClick={() => trackContactClick("phone")}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#0F172A] hover:border-sky-300 transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactStrip.callBtn}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200/80 border-y border-slate-200/80 self-start">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[54px] py-4 flex items-center justify-between gap-4 text-left font-bold text-sm text-[#0F172A] cursor-pointer hover:text-[#0284C7] transition-colors"
                  >
                    <span>{locale === "bn" ? faq.question_bn : faq.question_en}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                        isOpen && "rotate-180 text-[#0284C7]"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {locale === "bn" ? faq.answer_bn : faq.answer_en}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Calm Atmospheric Closing Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-3xl forma-calm-mesh border border-slate-200/80 p-8 sm:p-12 text-center space-y-5 shadow-xs">
          <h2 className="mx-auto max-w-2xl text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            {dict.finalCta.title}
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-600">{dict.finalCta.subtitle}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/templates"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#0F172A] px-7 text-sm font-bold text-white hover:bg-[#0284C7] transition-all active:scale-[0.98]"
            >
              <span>{dict.finalCta.button}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="#domain-checker"
              className="min-h-[46px] inline-flex items-center justify-center rounded-full border border-slate-300/90 bg-white/90 px-6 text-sm font-bold text-[#0F172A] hover:bg-white transition-colors"
            >
              {locale === "bn" ? "ডোমেইন খুঁজুন" : "Check Your Domain"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

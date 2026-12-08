"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Layers,
  MessageCircle,
  MessageSquareWarning,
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
import { Badge, Card, PriceTag, Reveal } from "@/components/ui";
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

  const showcaseTemplates = React.useMemo(() => {
    const filtered =
      selectedType === "all"
        ? templates
        : templates.filter((t) => t.shop_type === selectedType);
    return filtered;
  }, [selectedType, templates]);

  const activeHeroTemplate = templates.slice(0, 6)[heroIndex] ?? templates[0];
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

  const marqueeItems =
    locale === "bn"
      ? [
          "বিকাশ ও নগদ TrxID অটো-ভেরিফাই",
          "ঢাকার ভেতরে ও বাইরে ডেলিভারি জোন",
          "Meta Pixel + Server CAPI ট্র্যাকিং",
          "যেকোনো ব্যবসার জন্য কাস্টম ডিজাইন",
          "Steadfast & Pathao রেডি",
          "৩–৭ দিনে পূর্ণাঙ্গ সাইট লাইভ",
          "১০০% সোর্স ও ডোমেইন মালিকানা",
        ]
      : [
          "bKash & Nagad TrxID Ready",
          "Dhaka & Nationwide Delivery Zones",
          "Meta Pixel + Server CAPI",
          "Flexible For Any Niche or Brand",
          "Steadfast & Pathao Ready",
          "3–7 Day Turnaround",
          "100% Own Domain & Zero Monthly Fee",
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
      {/* 1. Cool Calm Dynamic Studio Hero with Real-Time Storefront Builder */}
      <section className="relative overflow-hidden border-b border-slate-200/75 forma-calm-mesh">
        <div
          className="pointer-events-none absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl animate-forma-aurora"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-1/5 h-72 w-72 rounded-full bg-teal-400/12 blur-3xl animate-forma-aurora"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-7 pb-12 sm:pt-10 sm:pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 min-w-0 space-y-4 animate-forma-enter">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 backdrop-blur-xs px-3.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" aria-hidden="true" />
                <span>{dict.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-[44px] font-extrabold tracking-tight text-[#0F172A] leading-[1.08]">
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
                    Turn Facebook inbox orders into a{" "}
                    <span className="bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0D9488] bg-clip-text text-transparent">
                      custom store
                    </span>{" "}
                    that sells 24/7
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {dict.hero.subtitle}
              </p>

              {/* Live Instant Shop Tester Right in Hero */}
              <div className="rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/90 p-3.5 shadow-[0_12px_36px_-16px_rgba(15,23,42,0.12)] space-y-2.5">
                <label
                  htmlFor="hero-shop-name"
                  className="flex items-center justify-between text-[11px] font-bold text-[#0F172A]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                    <span>
                      {locale === "bn"
                        ? "এখানেই আপনার শপের নাম লিখে প্রিভিউ দেখুন"
                        : "Type your shop name to preview live"}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200/70 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse" />
                    LIVE TEST
                  </span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="hero-shop-name"
                    type="text"
                    value={customShopName}
                    onChange={(e) => setCustomShopName(e.target.value)}
                    placeholder={
                      locale === "bn" ? "যেমন: রূপসী বুটিক / Dhaka Drops" : "e.g. Aarong Crafts / TechHub"
                    }
                    className="min-h-[42px] flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-sm font-semibold text-[#0F172A] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                  <Link
                    href={heroCustomizeHref}
                    className="min-h-[42px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-all shadow-sm active:scale-[0.98]"
                  >
                    <span>{locale === "bn" ? "কাস্টমাইজ করুন" : "Launch Studio"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="#domain-checker"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-5 text-xs sm:text-sm font-bold text-white hover:bg-[#0369A1] transition-colors shadow-xs"
                >
                  <span>
                    {locale === "bn" ? "ডোমেইন খালি আছে কি না দেখুন" : "Check domain availability"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/templates"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200/90 bg-white/90 px-4 text-xs sm:text-sm font-bold text-[#0F172A] hover:bg-white transition-colors"
                >
                  {locale === "bn" ? "সব ১৪+ ক্যাটাগরি দেখুন" : "Explore 14+ categories"}
                </Link>
              </div>

              {/* Compact Calm Telemetry Strip */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/80 px-3 py-2.5 shadow-2xs">
                  <p className="font-mono text-sm font-extrabold text-[#0F172A]">14+</p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {locale === "bn" ? "ব্যবসার ক্যাটাগরি" : "Flexible niches"}
                  </p>
                </div>
                <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/80 px-3 py-2.5 shadow-2xs">
                  <p className="font-mono text-sm font-extrabold text-[#0284C7]">3–7d</p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {locale === "bn" ? "সাইট হ্যান্ডওভার" : "Live launch"}
                  </p>
                </div>
                <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/80 px-3 py-2.5 shadow-2xs">
                  <p className="font-mono text-sm font-extrabold text-[#0F172A]">৳3,999</p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {locale === "bn" ? "শুরু হচ্ছে" : "Starting price"}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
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
          </div>
        </div>
      </section>

      {/* Live Velocity Marquee */}
      <div className="bg-[#0F172A] text-white border-b border-white/10 overflow-hidden py-2.5">
        <div className="animate-forma-marquee">
          {[...marqueeItems, ...marqueeItems].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-3 px-5 text-xs font-semibold tracking-wide text-slate-200 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Live Domain Availability Checker */}
      <DomainChecker variant="section" initialQuery={customShopName} />

      {/* 2. Real Photo-Rich Storefront Templates + 14+ Flexible Business Categories */}
      <section id="templates-showcase" className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <Badge variant="navy">{dict.templates.badge}</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {locale === "bn" ? (
                  <>
                    আসল ওয়েবসাইট <span className="font-editorial text-[#0284C7] font-normal">টেমপ্লেট</span> — আপনার ব্র্যান্ডের মতো সাজান
                  </>
                ) : (
                  <>
                    Real storefront <span className="font-editorial text-[#0284C7] font-normal">templates</span> built for BD shoppers
                  </>
                )}
              </h2>
              <p className="text-sm text-slate-600">{dict.templates.subtitle}</p>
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

        {/* Wrapping Category Pills (no awkward scrollbar) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "min-h-[38px] rounded-full px-4 text-xs font-bold border cursor-pointer transition-colors",
              selectedType === "all"
                ? "bg-[#121829] text-white border-[#121829]"
                : "bg-white text-[#121829] border-[#d6d3cb] hover:bg-[#F5F3F0]"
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
                "min-h-[38px] rounded-full px-4 text-xs font-bold border cursor-pointer transition-colors",
                selectedType === type
                  ? "bg-[#121829] text-white border-[#121829]"
                  : "bg-white text-[#121829] border-[#d6d3cb] hover:bg-[#F5F3F0]"
              )}
            >
              {dict.templates.shopTypes[type] ?? type}
            </button>
          ))}
        </div>

        {/* Rich Multi-Storefront Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseTemplates.map((template) => (
            <Card
              key={template.id}
              interactive
              padded={false}
              className="overflow-hidden flex flex-col h-full !border-slate-200/90 !bg-white !shadow-xs hover:!shadow-md transition-shadow"
            >
              <button
                type="button"
                onClick={() => setPreviewTemplate(template)}
                className="block w-full text-left p-2.5 bg-slate-100/80 border-b border-slate-200/80 group cursor-pointer"
                aria-label={`Live preview ${locale === "bn" ? template.name_bn : template.name_en}`}
              >
                <DeviceFrame
                  mode="browser"
                  urlLabel={`${template.slug.split("-")[0]}.com.bd`}
                  className="shadow-xs group-hover:shadow-md transition-shadow"
                >
                  <div className="p-1.5 bg-[#F8FAFC]">
                    <TemplatePreview template={template} locale={locale} mode="thumbnail" />
                  </div>
                </DeviceFrame>
              </button>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {dict.templates.shopTypes[template.shop_type] ?? template.shop_type}
                    </span>
                    <div className="flex gap-1.5">
                      {template.is_featured ? (
                        <Badge variant="orange">{dict.templates.popularBadge}</Badge>
                      ) : null}
                      {template.is_new ? (
                        <Badge variant="navy">{dict.templates.newBadge}</Badge>
                      ) : null}
                    </div>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0B101B]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                    {locale === "bn" ? template.description_bn : template.description_en}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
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
                      className="min-h-[38px] inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0B101B] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {locale === "bn" ? "প্রিভিউ" : "Preview"}
                    </button>
                    <Link
                      href={`/customize/${template.slug}`}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors shadow-2xs"
                    >
                      <span>{dict.templates.customizeCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Flexible Custom Category Launcher */}
        <Reveal>
          <div className="rounded-3xl bg-[#0F172A] text-white p-5 sm:p-7 forma-dark-grid border border-white/10 shadow-lg space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {locale === "bn"
                      ? "আপনার ব্যবসার ধরন ভিন্ন? সমস্যা নেই"
                      : "Selling something different? Every layout adapts 100%"}
                  </span>
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  {locale === "bn"
                    ? "আরও ৬+ ক্যাটাগরি অথবা নিজের ব্যবসার নাম লিখে স্টোর শুরু করুন"
                    : "Start from any extra niche or type your exact business category"}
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
                  className="min-h-[42px] flex-1 rounded-xl bg-white/10 border border-white/20 px-3 text-xs sm:text-sm text-white placeholder:text-white/55 focus:border-sky-400 focus:outline-none"
                />
                <Link
                  href={`/customize/${templates[0]?.slug ?? "fashion-clothing"}?shopName=${encodeURIComponent(
                    customNicheQuery.trim() || "My Custom Brand"
                  )}`}
                  className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 text-xs font-bold text-white hover:bg-[#0EA5E9] transition-colors"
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
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-xs font-bold text-white transition-colors"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: niche.accent }}
                      aria-hidden="true"
                    />
                    <span>{locale === "bn" ? niche.labelBn : niche.labelEn}</span>
                    <ArrowRight className="h-3 w-3 text-white/70" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. Interactive Before vs. After + Live BD Commerce Bento Grid */}
      <section className="bg-white border-y border-[#e5e2db] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Before/After Switcher Card */}
            <div className="lg:col-span-7 rounded-2xl bg-[#F5F3F0] border border-[#e5e2db] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <Badge variant="orange">
                    {locale === "bn" ? "কেন নিজের ওয়েবসাইট?" : "Why upgrade from inbox?"}
                  </Badge>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#121829]">
                    {locale === "bn"
                      ? "ইনবক্সের ঝামেলা বনাম অটো-অর্ডার স্টোর"
                      : "Messenger inbox chaos vs. automated storefront"}
                  </h2>
                </div>

                <div className="inline-flex rounded-full bg-white p-1 border border-slate-200 self-start">
                  <button
                    type="button"
                    onClick={() => setCompareMode("before")}
                    className={cn(
                      "min-h-[36px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer",
                      compareMode === "before"
                        ? "bg-[#0F172A] text-white"
                        : "text-slate-600 hover:text-[#0F172A]"
                    )}
                  >
                    {locale === "bn" ? "আগে: শুধু ইনবক্স" : "Before: Inbox only"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode("after")}
                    className={cn(
                      "min-h-[36px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer",
                      compareMode === "after"
                        ? "bg-[#0284C7] text-white"
                        : "text-slate-600 hover:text-[#0F172A]"
                    )}
                  >
                    {locale === "bn" ? "এখন: Forma ওয়েবসাইট" : "After: Forma site"}
                  </button>
                </div>
              </div>

              {compareMode === "before" ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      titleBn: "“দাম কত?” বারবার উত্তর",
                      titleEn: "Replying “Price please?” all day",
                      bodyBn: "প্রতিটি ক্রেতাকে আলাদা করে ছবি, সাইজ ও দাম পাঠাতে ঘণ্টা কেটে যায়।",
                      bodyEn: "Hours lost repeating prices, sizes, and delivery charges in chat.",
                    },
                    {
                      titleBn: "অর্ডার হারিয়ে যাওয়া",
                      titleEn: "Lost orders in Messenger",
                      bodyBn: "ইনবক্সের ভিড়ে ঠিকানা বা ফোন নম্বর ভুল হয়ে যায়।",
                      bodyEn: "Addresses and phone numbers get buried across chat threads.",
                    },
                    {
                      titleBn: "অ্যাডে কম কনভার্শন",
                      titleEn: "Lower ad ROAS",
                      bodyBn: "ফেসবুক পিক্সেল সরাসরি অর্ডার ট্র্যাক করতে পারে না।",
                      bodyEn: "No automatic Purchase tracking for Meta ads.",
                    },
                  ].map((item) => (
                    <div key={item.titleEn} className="rounded-xl bg-white border border-[#e5e2db] p-3.5 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700">
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                      </div>
                      <p className="text-xs text-[#5A6175] leading-relaxed">
                        {locale === "bn" ? item.bodyBn : item.bodyEn}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      titleBn: "২৪/৭ অটোমেটিক অর্ডার",
                      titleEn: "24/7 direct checkout",
                      bodyBn: "ক্রেতা নিজেই ছবি, দাম ও স্টক দেখে ১ মিনিটে অর্ডার করেন।",
                      bodyEn: "Shoppers browse stock, pick variants, and check out in 60s.",
                    },
                    {
                      titleBn: "বিকাশ/নগদ ও ডেলিভারি জোন",
                      titleEn: "bKash + delivery zones",
                      bodyBn: "ঢাকার ভেতরে/বাইরে চার্জ ও TrxID অটোমেটিক সেভ হয়।",
                      bodyEn: "Shipping zones and bKash TrxID captured automatically.",
                    },
                    {
                      titleBn: "পিক্সেল ও CAPI ট্র্যাকিং",
                      titleEn: "Pixel + Conversions API",
                      bodyBn: "ফেসবুক অ্যাডের প্রতিটি অর্ডার ট্র্যাক হয়ে বিক্রি বাড়ায়।",
                      bodyEn: "Server-deduplicated Purchase events boost ad ROAS.",
                    },
                  ].map((item) => (
                    <div key={item.titleEn} className="rounded-xl bg-white border border-[#E8590C]/30 p-3.5 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b84406]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                      </div>
                      <p className="text-xs text-[#121829] leading-relaxed">
                        {locale === "bn" ? item.bodyBn : item.bodyEn}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Live BD Delivery + bKash Bento Preview */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] text-white p-5 sm:p-6 flex flex-col justify-between gap-4 border border-white/10">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === "bn" ? "লাইভ চেকআউট সিমুলেটর" : "Live BD Checkout Simulator"}</span>
                </span>
                <span className="rounded-full bg-teal-500/20 text-teal-300 px-2 py-0.5 text-[10px] font-mono font-bold">
                  CAPI: Purchase ৳2,520
                </span>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/80 font-semibold">
                    {locale === "bn" ? "ডেলিভারি এরিয়া নির্বাচন করুন" : "Select Delivery Zone"}
                  </span>
                  <span className="font-mono text-white font-bold">
                    {demoDeliveryZone === "dhaka" ? "৳70" : "৳130"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoDeliveryZone("dhaka")}
                    className={cn(
                      "rounded-lg py-2 px-3 text-xs font-bold cursor-pointer transition-colors border",
                      demoDeliveryZone === "dhaka"
                        ? "bg-[#0284C7] border-[#0284C7] text-white"
                        : "bg-white/5 border-white/15 text-white/75"
                    )}
                  >
                    {locale === "bn" ? "ঢাকার ভেতরে (৳৭০)" : "Inside Dhaka (৳70)"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoDeliveryZone("outside")}
                    className={cn(
                      "rounded-lg py-2 px-3 text-xs font-bold cursor-pointer transition-colors border",
                      demoDeliveryZone === "outside"
                        ? "bg-[#0284C7] border-[#0284C7] text-white"
                        : "bg-white/5 border-white/15 text-white/75"
                    )}
                  >
                    {locale === "bn" ? "ঢাকার বাইরে (৳১৩০)" : "Outside Dhaka (৳130)"}
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <span className="text-white/70">
                    {locale === "bn" ? "সর্বমোট বিল (বিকাশ / COD)" : "Total Payable (bKash / COD)"}
                  </span>
                  <span className="font-mono text-base font-extrabold text-teal-300">
                    ৳{demoDeliveryZone === "dhaka" ? "2,520" : "2,580"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  <span>{locale === "bn" ? "স্লো মোবাইলেও সুপার ফাস্ট" : "Instant load on 3G/4G mobile"}</span>
                </span>
                <span className="font-mono text-sky-400">100% Automatic</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 3-Step How It Works + Included Stack */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 space-y-6">
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <Badge variant="default">{dict.howItWorks.badge}</Badge>
              <h2 className="text-2xl font-extrabold text-[#121829]">{dict.howItWorks.title}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {dict.howItWorks.steps.map((item) => (
                <Card key={item.step} interactive className="bg-white border-[#e5e2db] p-4 space-y-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#121829] font-mono text-xs font-extrabold text-[#FF7A33]">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#121829]">{item.title}</h3>
                  <p className="text-xs text-[#5A6175] leading-relaxed">{item.body}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <Badge variant="navy">{dict.includes.badge}</Badge>
              <h2 className="text-2xl font-extrabold text-[#121829]">{dict.includes.title}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {dict.includes.items.map((item, idx) => {
                const Icon = includeIcons[idx] ?? Check;
                return (
                  <div key={item.title} className="rounded-2xl bg-white border border-[#e5e2db] p-3.5 space-y-1.5">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8590C]/10 text-[#E8590C]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-[#121829]">{item.title}</h3>
                    <p className="text-xs text-[#5A6175] line-clamp-2">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Packages from Admin */}
      <section className="bg-white border-y border-[#e5e2db] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <Badge variant="orange">{dict.pricing.badge}</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                {dict.pricing.title}
              </h2>
              <p className="text-sm text-[#5A6175]">{dict.pricing.subtitle}</p>
            </div>
            <Link href="/pricing" className="text-xs font-bold text-[#E8590C] hover:underline">
              {locale === "bn" ? "সব প্যাকেজ ও অ্যাড-অন দেখুন →" : "Compare full pricing & add-ons →"}
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {packages.map((pkg, idx) => (
              <Reveal key={pkg.id} delayMs={idx * 60}>
                <Card
                  interactive
                  className={cn(
                    "h-full flex flex-col justify-between space-y-5 bg-[#F8FAFC]",
                    pkg.is_highlighted && "bg-white border-2 border-[#0284C7] ring-4 ring-sky-500/10"
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold text-[#0F172A]">
                        {locale === "bn" ? pkg.name_bn : pkg.name_en}
                      </h3>
                      {pkg.is_highlighted ? (
                        <Badge variant="navy">{dict.pricing.popularTag}</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {locale === "bn" ? pkg.description_bn : pkg.description_en}
                    </p>
                    <div>
                      <PriceTag amount={pkg.price} locale={locale} size="lg" />
                      <p className="mt-1 text-xs font-bold text-[#0284C7]">
                        {pkg.includes_domain
                          ? locale === "bn"
                            ? `ডোমেইন ফ্রি + ${pkg.after_service_months} মাস ফ্রি সার্ভিস`
                            : `Domain included + ${pkg.after_service_months} months service`
                          : locale === "bn"
                            ? `ডোমেইন ছাড়া (ডোমেইনসহ ৳৪,৯৯৯)`
                            : `Without domain (৳4,999 with domain)`}
                      </p>
                      <p className="mt-1 font-mono text-[11px] font-semibold text-slate-500">
                        {pkg.included_feature_limit}{" "}
                        {locale === "bn" ? "টি ফিচার" : "features"}
                        {pkg.custom_feature_limit > 0
                          ? ` + ${pkg.custom_feature_limit} ${locale === "bn" ? "কাস্টম" : "custom"}`
                          : ""}{" "}
                        · {formatNumber(pkg.delivery_days, locale)} {dict.common.days}
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-2 border-t border-slate-200/80 text-xs sm:text-sm text-[#0F172A]">
                      {pkg.featureIds.slice(0, 6).map((fid) => {
                        const feat = featureById.get(fid);
                        if (!feat) return null;
                        return (
                          <li key={fid} className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{locale === "bn" ? feat.name_bn : feat.name_en}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <Link
                    href="/templates"
                    className={cn(
                      "min-h-[42px] inline-flex items-center justify-center rounded-xl px-4 text-xs sm:text-sm font-bold transition-colors",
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
        </div>
      </section>

      {/* 6. Testimonials (Hidden unless real published reviews exist in Admin) */}
      {reviews.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
          <div className="space-y-1">
            <Badge variant="default">{dict.reviews.badge}</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
              {dict.reviews.title}
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((rev) => (
              <Card interactive key={rev.id} className="space-y-3">
                <div className="flex items-center gap-1 text-[#E8590C]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-sm text-[#121829] leading-relaxed">
                  {locale === "bn" ? rev.body_bn : rev.body_en}
                </p>
                <div className="pt-2 border-t border-[#e5e2db]">
                  <p className="text-sm font-bold text-[#121829]">{rev.name}</p>
                  <p className="text-xs text-[#5A6175]">{rev.business}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {/* 7. FAQ + Direct Contact + Final CTA Combined Tightly */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="space-y-1 pb-2">
              <Badge variant="default">{dict.faq.badge}</Badge>
              <h2 className="text-2xl font-extrabold text-[#121829]">{dict.faq.title}</h2>
            </div>
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <Card key={faq.id} padded={false} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-4 text-left font-bold text-xs sm:text-sm text-[#121829] cursor-pointer hover:bg-[#faf9f6] transition-colors"
                  >
                    <span>{locale === "bn" ? faq.question_bn : faq.question_en}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#5A6175] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#E8590C]"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-4 pb-3.5 text-xs sm:text-sm text-[#5A6175] leading-relaxed border-t border-[#f0ede6] pt-2.5">
                      {locale === "bn" ? faq.answer_bn : faq.answer_en}
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <Card className="bg-white space-y-4 p-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E8590C]">
                <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                <span>{locale === "bn" ? "সরাসরি পরামর্শ" : "Need advice?"}</span>
              </div>
              <h2 className="text-lg font-extrabold text-[#121829]">{dict.contactStrip.title}</h2>
              <p className="text-xs sm:text-sm text-[#5A6175]">{dict.contactStrip.subtitle}</p>
              <div className="flex flex-wrap gap-2">
                {cleanWa ? (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackContactClick("whatsapp")}
                    className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#E8590C] px-4 text-xs font-bold text-white hover:bg-[#cf4e08] transition-colors"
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
                    className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-3.5 text-xs font-bold text-[#121829] hover:bg-[#F5F3F0] transition-colors"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.contactStrip.messengerBtn}</span>
                  </a>
                ) : null}
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  onClick={() => trackContactClick("phone")}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-3.5 text-xs font-bold text-[#121829] hover:bg-[#F5F3F0] transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactStrip.callBtn}</span>
                </a>
              </div>
            </Card>

            <div className="rounded-3xl bg-[#0F172A] forma-dark-grid p-6 text-white space-y-3 shadow-lg border border-white/10">
              <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">
                {dict.finalCta.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">{dict.finalCta.subtitle}</p>
              <Link
                href="/templates"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-6 text-xs sm:text-sm font-bold text-white hover:bg-[#0EA5E9] transition-all active:scale-[0.98]"
              >
                <span>{dict.finalCta.button}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

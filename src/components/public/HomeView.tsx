"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Send,
  ShoppingBag,
  Smartphone,
  Star,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card, PriceTag, Reveal } from "@/components/ui";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { HeroShowcase } from "./HeroShowcase";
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
    return filtered.slice(0, 6);
  }, [selectedType, templates]);

  const includeIcons = [ShoppingBag, Wallet, Truck, Smartphone];
  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, "");

  return (
    <>
      {/* 1. Dynamic Hero with Architectural Dot Grid */}
      <section className="relative overflow-hidden border-b border-[#e5e2db] forma-grid-bg">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 min-w-0 space-y-6 animate-forma-enter">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#e5e2db] px-3.5 py-1.5 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#E8590C]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-wide text-[#121829]">
                  {dict.hero.badge}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#121829] leading-[1.13]">
                {dict.hero.title}
              </h1>
              <p className="text-base sm:text-lg text-[#5A6175] leading-relaxed max-w-xl">
                {dict.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/templates"
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8590C] px-7 py-3 text-base font-bold text-white hover:bg-[#cf4e08] shadow-[0_10px_24px_rgba(232,89,12,0.24)] transition-all active:scale-[0.98]"
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  href="/#how-it-works"
                  className="min-h-[50px] inline-flex items-center justify-center rounded-2xl border border-[#d6d3cb] bg-white px-6 py-3 text-base font-bold text-[#121829] hover:bg-[#faf9f6] transition-colors"
                >
                  {dict.hero.secondaryCta}
                </Link>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-[#5A6175]">
                {dict.hero.trustLine}
              </p>
            </div>

            <div className="lg:col-span-6 min-w-0">
              <HeroShowcase
                templates={templates}
                locale={locale}
                shopTypeLabels={dict.templates.shopTypes}
                startingFromLabel={dict.common.startingFrom}
                customizeLabel={dict.templates.customizeCta}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Before vs. After Comparison */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16">
        <Reveal>
          <Card className="p-6 sm:p-8 space-y-6 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Badge variant="orange">
                  {locale === "bn" ? "কেন নিজের ওয়েবসাইট?" : "Why a real website?"}
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                  {locale === "bn"
                    ? "ইনবক্সের ঝামেলা বনাম নিজস্ব অটো-অর্ডার স্টোর"
                    : "Messenger inbox chaos vs. your own storefront"}
                </h2>
              </div>

              <div className="inline-flex rounded-full bg-[#F5F3F0] p-1 border border-[#e5e2db] self-start">
                <button
                  type="button"
                  onClick={() => setCompareMode("before")}
                  className={cn(
                    "min-h-[40px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer",
                    compareMode === "before"
                      ? "bg-[#121829] text-white"
                      : "text-[#5A6175] hover:text-[#121829]"
                  )}
                >
                  {locale === "bn" ? "আগে: শুধু ইনবক্স" : "Before: Inbox only"}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("after")}
                  className={cn(
                    "min-h-[40px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer",
                    compareMode === "after"
                      ? "bg-[#E8590C] text-white"
                      : "text-[#5A6175] hover:text-[#121829]"
                  )}
                >
                  {locale === "bn" ? "এখন: Forma ওয়েবসাইট" : "After: Forma site"}
                </button>
              </div>
            </div>

            {compareMode === "before" ? (
              <div className="grid gap-4 sm:grid-cols-3">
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
                    bodyBn: "ইনবক্সের ভিড়ে ঠিকানা, ফোন নম্বর বা ডেলিভারি চার্জ ভুল হয়ে যায়।",
                    bodyEn: "Addresses and phone numbers get buried across chat threads.",
                  },
                  {
                    titleBn: "অ্যাডে কম কনভার্শন",
                    titleEn: "Lower ad ROAS",
                    bodyBn: "ফেসবুক পিক্সেল সরাসরি অর্ডার ট্র্যাক করতে পারে না, অ্যাড খরচ বাড়ে।",
                    bodyEn: "No automatic Purchase tracking for Meta ads.",
                  },
                ].map((item) => (
                  <div
                    key={item.titleEn}
                    className="rounded-2xl bg-[#F5F3F0] border border-[#e5e2db] p-4 space-y-2"
                  >
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                    </div>
                    <p className="text-sm text-[#5A6175]">
                      {locale === "bn" ? item.bodyBn : item.bodyEn}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    titleBn: "২৪/৭ অটোমেটিক অর্ডার",
                    titleEn: "24/7 direct checkout",
                    bodyBn: "ক্রেতা নিজেই ছবি, দাম ও স্টক দেখে ১ মিনিটে অর্ডার কনফার্ম করেন।",
                    bodyEn: "Shoppers browse stock, add to cart, and check out in 60 seconds.",
                  },
                  {
                    titleBn: "বিকাশ/নগদ ও ডেলিভারি চার্জ",
                    titleEn: "Built-in bKash & delivery zones",
                    bodyBn: "ঢাকার ভেতরে/বাইরে ডেলিভারি চার্জ ও TrxID স্বয়ংক্রিয়ভাবে সেভ হয়।",
                    bodyEn: "Zone shipping fees and TrxID verification handled automatically.",
                  },
                  {
                    titleBn: "পিক্সেল ও CAPI ট্র্যাকিং",
                    titleEn: "Pixel + Conversions API",
                    bodyBn: "ফেসবুক অ্যাডের প্রতিটি অর্ডার ট্র্যাক হয়ে বিক্রি বাড়াতে সাহায্য করে।",
                    bodyEn: "Server-deduplicated Purchase events optimize your Facebook ads.",
                  },
                ].map((item) => (
                  <div
                    key={item.titleEn}
                    className="rounded-2xl bg-[#E8590C]/5 border border-[#E8590C]/25 p-4 space-y-2"
                  >
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b84406]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{locale === "bn" ? item.titleBn : item.titleEn}</span>
                    </div>
                    <p className="text-sm text-[#121829]">
                      {locale === "bn" ? item.bodyBn : item.bodyEn}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Reveal>
      </section>

      {/* 3. 3-Step How It Works */}
      <section id="how-it-works" className="bg-white border-y border-[#e5e2db] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <Reveal>
            <div className="max-w-2xl space-y-2">
              <Badge variant="default">{dict.howItWorks.badge}</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                {dict.howItWorks.title}
              </h2>
              <p className="text-sm sm:text-base text-[#5A6175]">{dict.howItWorks.subtitle}</p>
            </div>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {dict.howItWorks.steps.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 90}>
                <Card interactive className="h-full bg-[#F5F3F0] border-[#e5e2db] space-y-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#121829] text-sm font-extrabold text-[#FF7A33]">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#121829]">{item.title}</h3>
                  <p className="text-sm text-[#5A6175] leading-relaxed">{item.body}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Template Showcase by Business Type */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-16 space-y-7">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <Badge variant="orange">{dict.templates.badge}</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                {dict.templates.title}
              </h2>
              <p className="text-sm sm:text-base text-[#5A6175]">{dict.templates.subtitle}</p>
            </div>
            <Link
              href="/templates"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-bold text-[#E8590C] hover:underline shrink-0"
            >
              <span>{dict.templates.viewAll}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "min-h-[44px] rounded-full px-4 text-sm font-semibold whitespace-nowrap border cursor-pointer transition-colors",
              selectedType === "all"
                ? "bg-[#121829] text-white border-[#121829]"
                : "bg-white text-[#121829] border-[#d6d3cb] hover:bg-[#F5F3F0]"
            )}
          >
            {dict.templates.allTypes}
          </button>
          {shopTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={cn(
                "min-h-[44px] rounded-full px-4 text-sm font-semibold whitespace-nowrap border cursor-pointer transition-colors",
                selectedType === type
                  ? "bg-[#121829] text-white border-[#121829]"
                  : "bg-white text-[#121829] border-[#d6d3cb] hover:bg-[#F5F3F0]"
              )}
            >
              {dict.templates.shopTypes[type] ?? type}
            </button>
          ))}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseTemplates.map((template, idx) => (
            <Reveal key={template.id} delayMs={idx * 60}>
              <Card interactive padded={false} className="overflow-hidden flex flex-col h-full">
                <Link
                  href={`/templates/${template.slug}`}
                  className="block p-3 bg-[#faf9f6] border-b border-[#e5e2db] group"
                >
                  <DeviceFrame
                    mode="browser"
                    urlLabel={`${template.slug.split("-")[0]}.com.bd`}
                    className="shadow-sm group-hover:shadow-md transition-shadow"
                  >
                    <div className="p-2 bg-[#faf9f6]">
                      <TemplatePreview template={template} locale={locale} mode="thumbnail" />
                    </div>
                  </DeviceFrame>
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#5A6175]">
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
                    <h3 className="text-lg font-extrabold text-[#121829]">
                      {locale === "bn" ? template.name_bn : template.name_en}
                    </h3>
                    <p className="text-sm text-[#5A6175] line-clamp-2">
                      {locale === "bn" ? template.description_bn : template.description_en}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e5e2db]">
                    <PriceTag
                      amount={template.base_price}
                      locale={locale}
                      prefix={dict.common.startingFrom}
                      size="sm"
                    />
                    <Link
                      href={`/templates/${template.slug}`}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#E8590C] px-4 text-xs font-bold text-white hover:bg-[#cf4e08] transition-colors"
                    >
                      <span>{dict.templates.previewCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. What Every Site Includes */}
      <section className="bg-[#121829] text-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <Reveal>
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center rounded-full bg-[#FF7A33]/20 px-3 py-1 text-xs font-bold text-[#FF7A33]">
                {dict.includes.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {dict.includes.title}
              </h2>
              <p className="text-sm sm:text-base text-white/75">{dict.includes.subtitle}</p>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {dict.includes.items.map((item, idx) => {
              const Icon = includeIcons[idx] ?? Check;
              return (
                <Reveal key={item.title} delayMs={idx * 80}>
                  <div className="h-full rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3 hover:bg-white/10 transition-colors">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF7A33]/20 text-[#FF7A33]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                    <p className="text-sm text-white/75 leading-relaxed">{item.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Packages from Admin */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-16 space-y-8">
        <Reveal>
          <div className="max-w-2xl space-y-2">
            <Badge variant="orange">{dict.pricing.badge}</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
              {dict.pricing.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5A6175]">{dict.pricing.subtitle}</p>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg, idx) => (
            <Reveal key={pkg.id} delayMs={idx * 80}>
              <Card
                interactive
                className={cn(
                  "h-full flex flex-col justify-between space-y-6",
                  pkg.is_highlighted && "border-2 border-[#E8590C] ring-4 ring-[#E8590C]/10"
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-[#121829]">
                      {locale === "bn" ? pkg.name_bn : pkg.name_en}
                    </h3>
                    {pkg.is_highlighted ? (
                      <Badge variant="orange">{dict.pricing.popularTag}</Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-[#5A6175]">
                    {locale === "bn" ? pkg.description_bn : pkg.description_en}
                  </p>
                  <div className="pt-1">
                    <PriceTag amount={pkg.price} locale={locale} size="lg" />
                    <p className="mt-1 text-xs font-medium text-[#5A6175]">
                      {dict.pricing.deliveryDays}: {formatNumber(pkg.delivery_days, locale)}{" "}
                      {dict.common.days}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-[#e5e2db] text-sm text-[#121829]">
                    {pkg.featureIds.slice(0, 6).map((fid) => {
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
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. Testimonials (Hidden unless real published reviews exist in Admin) */}
      {reviews.length > 0 ? (
        <section className="bg-white border-y border-[#e5e2db] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="space-y-2">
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
          </div>
        </section>
      ) : null}

      {/* 8. FAQ from Admin */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14 sm:py-16 space-y-6">
        <Reveal>
          <div className="text-center space-y-2">
            <Badge variant="default">{dict.faq.badge}</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">{dict.faq.title}</h2>
            <p className="text-sm sm:text-base text-[#5A6175]">{dict.faq.subtitle}</p>
          </div>
        </Reveal>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <Card key={faq.id} padded={false} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#121829] cursor-pointer hover:bg-[#faf9f6] transition-colors"
                >
                  <span>{locale === "bn" ? faq.question_bn : faq.question_en}</span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-[#5A6175] transition-transform duration-200",
                      isOpen && "rotate-180 text-[#E8590C]"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <div className="px-5 pb-4 text-sm text-[#5A6175] leading-relaxed border-t border-[#f0ede6] pt-3">
                    {locale === "bn" ? faq.answer_bn : faq.answer_en}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      </section>

      {/* 9. Contact Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-10">
        <Reveal>
          <Card className="bg-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E8590C]">
                <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                <span>{locale === "bn" ? "সরাসরি পরামর্শ" : "Need advice?"}</span>
              </div>
              <h2 className="text-xl font-extrabold text-[#121829]">{dict.contactStrip.title}</h2>
              <p className="text-sm text-[#5A6175]">{dict.contactStrip.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {cleanWa ? (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackContactClick("whatsapp")}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E8590C] px-4 text-sm font-bold text-white hover:bg-[#cf4e08] transition-colors"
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
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-4 text-sm font-bold text-[#121829] hover:bg-[#F5F3F0] transition-colors"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactStrip.messengerBtn}</span>
                </a>
              ) : null}
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                onClick={() => trackContactClick("phone")}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-4 text-sm font-bold text-[#121829] hover:bg-[#F5F3F0] transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{dict.contactStrip.callBtn}</span>
              </a>
            </div>
          </Card>
        </Reveal>
      </section>

      {/* 10. Final Call to Action */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <Reveal>
          <div className="rounded-2xl bg-[#121829] px-6 py-10 sm:px-10 sm:py-14 text-center text-white space-y-4 shadow-xl">
            <h2 className="text-2xl sm:text-4xl font-extrabold">{dict.finalCta.title}</h2>
            <p className="text-sm sm:text-base text-white/75 max-w-xl mx-auto">
              {dict.finalCta.subtitle}
            </p>
            <div className="pt-2">
              <Link
                href="/templates"
                className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8590C] px-8 py-3 text-base font-bold text-white hover:bg-[#cf4e08] transition-all active:scale-[0.98]"
              >
                <span>{dict.finalCta.button}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Search, SearchX, Sparkles, X } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { EXTRA_FLEXIBLE_NICHES } from "@/templates/demoCatalog";
import { layoutForShopType, type SFLayout } from "@/templates/storefront/types";
import { TemplateQuickPreviewModal } from "./TemplateQuickPreviewModal";
import { TemplateCard } from "./TemplateCard";
import type { PublicTemplate } from "@/lib/catalog";
import { formatNumber } from "@/i18n/format";
import { cn } from "@/lib/utils";

const STYLE_FILTERS: Array<{ id: SFLayout | "all"; bn: string; en: string; swatch: string }> = [
  { id: "all", bn: "সব স্টাইল", en: "All styles", swatch: "linear-gradient(135deg,#121829 50%,#FF7A30 50%)" },
  { id: "editorial", bn: "এডিটোরিয়াল", en: "Editorial", swatch: "#E9DFD1" },
  { id: "luxury", bn: "লাক্সারি", en: "Luxury", swatch: "linear-gradient(135deg,#0D0C0A 55%,#C9A24B 55%)" },
  { id: "tech", bn: "ডার্ক টেক", en: "Dark tech", swatch: "linear-gradient(135deg,#07090F 55%,#FF7A30 55%)" },
  { id: "botanical", bn: "সফট বিউটি", en: "Soft beauty", swatch: "#F7D9CF" },
  { id: "playful", bn: "প্লেফুল", en: "Playful", swatch: "linear-gradient(135deg,#FFD84D 50%,#7CD4FF 50%)" },
  { id: "warm", bn: "ওয়ার্ম", en: "Warm", swatch: "#C47A3A" },
  { id: "organic", bn: "সুপারশপ", en: "Supershop", swatch: "#2F6B3A" },
  { id: "street", bn: "স্ট্রিট", en: "Street", swatch: "#0B0B0B" },
  { id: "curated", bn: "কিউরেটেড", en: "Curated", swatch: "#7C3AED" },
  { id: "clinic", bn: "ক্লিনিক্যাল", en: "Clinical", swatch: "#0E8F7E" },
];

export function TemplatesGalleryView({
  templates,
  initialDomain,
  initialShop,
}: {
  templates: PublicTemplate[];
  initialDomain?: string;
  initialShop?: string;
}) {
  const { locale, dict } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const [type, setType] = React.useState("all");
  const [style, setStyle] = React.useState<SFLayout | "all">("all");
  const [query, setQuery] = React.useState("");
  const [preview, setPreview] = React.useState<PublicTemplate | null>(null);
  const [preferredDomain, setPreferredDomain] = React.useState(initialDomain ?? "");

  React.useEffect(() => {
    try {
      if (initialDomain) {
        window.localStorage.setItem("forma_preferred_domain", initialDomain);
        setPreferredDomain(initialDomain);
      } else {
        const stored = window.localStorage.getItem("forma_preferred_domain");
        if (stored) setPreferredDomain(stored);
      }
    } catch {
      /* ignore */
    }
  }, [initialDomain]);

  const shopTypes = React.useMemo(() => Array.from(new Set(templates.map((t) => t.shop_type))), [templates]);
  const availableStyles = React.useMemo(() => new Set(templates.map((t) => layoutForShopType(t.shop_type))), [templates]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      if (type !== "all" && t.shop_type !== type) return false;
      if (style !== "all" && layoutForShopType(t.shop_type) !== style) return false;
      if (!q) return true;
      return [t.name_bn, t.name_en, t.description_bn, t.description_en, t.shop_type, dict.templates.shopTypes[t.shop_type] ?? "", ...(t.style_tags ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [templates, type, style, query, dict.templates.shopTypes]);

  const reset = () => {
    setType("all");
    setStyle("all");
    setQuery("");
  };
  const customizeQuery = initialShop ? `shopName=${encodeURIComponent(initialShop)}` : undefined;

  return (
    <>
      {preview ? <TemplateQuickPreviewModal template={preview} locale={locale} onClose={() => setPreview(null)} /> : null}

      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#E7E6E1] bg-white">
        <div className="absolute inset-0 forma-grid-bg opacity-50 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" />
        <div className="relative f-container pt-14 sm:pt-20 pb-10">
          <div className="max-w-3xl">
            <span className="f-eyebrow">
              <Sparkles className="h-4 w-4" /> {L(`${formatNumber(templates.length, locale)}টি টেমপ্লেট`, `${templates.length} templates`)}
            </span>
            <h1 className="f-display mt-4 text-[38px] sm:text-[60px] text-[#121829]">
              {L("আপনার ব্যবসার জন্য ", "Find the design that ")}
              <span className="f-serif-accent text-[#FF7A30]">{L("সঠিক ডিজাইন", "fits your brand")}</span>
            </h1>
            <p className="mt-4 text-[16.5px] text-slate-600 max-w-2xl">
              {L(
                "প্রতিটি টেমপ্লেটে শপ, প্রোডাক্ট, কার্ট, চেকআউট আর অর্ডার ট্র্যাকিং পেজ আছে। লাইভ প্রিভিউতে ক্লিক করে পুরো সাইট ঘুরে দেখুন।",
                "Every template ships with shop, product, cart, checkout and order-tracking pages. Open a live preview and click through the whole site."
              )}
            </p>
          </div>

          <div className="mt-8 flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={L("খুঁজুন: শাড়ি, কেক, গ্যাজেট…", "Search: saree, cakes, gadgets…")}
                className="w-full h-[52px] rounded-full border border-[#E7E6E1] bg-white pl-11 pr-11 text-[15px] text-[#121829] outline-none focus:border-[#FF7A30] focus:ring-4 focus:ring-[#FF7A30]/15 transition"
              />
              {query ? (
                <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer" aria-label="clear">
                  <X className="h-4 w-4 text-slate-500" />
                </button>
              ) : null}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 lg:pb-0">
              {STYLE_FILTERS.filter((s) => s.id === "all" || availableStyles.has(s.id as SFLayout)).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    "shrink-0 h-10 pl-1.5 pr-4 rounded-full border text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer transition",
                    style === s.id ? "bg-[#121829] text-white border-[#121829]" : "bg-white text-slate-600 border-[#E7E6E1] hover:border-slate-300"
                  )}
                >
                  <span className="h-7 w-7 rounded-full ring-1 ring-black/10" style={{ background: s.swatch }} />
                  {bn ? s.bn : s.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky niche bar */}
      <div className="sticky top-[68px] z-30 border-b border-[#E7E6E1] bg-[#FAFAF7]/90 backdrop-blur-xl">
        <div className="f-container flex gap-1.5 overflow-x-auto py-3">
          {["all", ...shopTypes].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setType(s)}
              className={cn(
                "shrink-0 h-9 px-4 rounded-full text-[13.5px] font-semibold transition cursor-pointer",
                type === s ? "bg-[#FF7A30] text-white shadow-[0_6px_20px_-8px_rgba(255,122,48,.8)]" : "text-slate-600 hover:bg-white hover:text-[#121829]"
              )}
            >
              {s === "all" ? L("সবগুলো", "All") : dict.templates.shopTypes[s] ?? s}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-[#FAFAF7] py-10 sm:py-14">
        <div className="f-container">
          {preferredDomain ? (
            <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[14px]">
              <span className="flex items-center gap-2 font-semibold text-[#121829]">
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                {L("নির্বাচিত ডোমেইন:", "Selected domain:")} <span className="font-mono text-emerald-800">{preferredDomain}</span>
              </span>
              <span className="text-slate-600">{L("যেকোনো টেমপ্লেটে কাস্টমাইজ চাপলে এটি অর্ডারে যুক্ত হবে", "Hit Customize on any template to attach it to your order")}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between mb-6">
            <p className="text-[14px] text-slate-500">
              {L(`${formatNumber(filtered.length, locale)}টি টেমপ্লেট পাওয়া গেছে`, `${filtered.length} templates`)}
            </p>
            {type !== "all" || style !== "all" || query ? (
              <button type="button" onClick={reset} className="text-[13.5px] font-semibold text-[#C2410C] hover:underline cursor-pointer">
                {L("ফিল্টার মুছুন", "Clear filters")}
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#d9d8d2] bg-white py-20 text-center">
              <SearchX className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-4 text-[18px] font-bold text-[#121829]">{L("কোনো টেমপ্লেট মেলেনি", "No templates match")}</p>
              <p className="mt-1 text-[14px] text-slate-500">{L("অন্য শব্দ দিয়ে খুঁজুন বা ফিল্টার মুছে দিন।", "Try another word or clear the filters.")}</p>
              <button type="button" onClick={reset} className="f-btn f-btn-dark mt-6 h-11 cursor-pointer">
                {L("সব টেমপ্লেট দেখুন", "Show all templates")}
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => (
                <TemplateCard key={t.id} template={t} locale={locale} onPreview={setPreview} query={customizeQuery} />
              ))}
            </div>
          )}

          {/* Other businesses */}
          <div className="mt-16 relative overflow-hidden rounded-[32px] f-hero-bg f-noise p-8 sm:p-12 text-white">
            <div className="absolute inset-0 f-grid-lines opacity-50" />
            <div className="relative grid lg:grid-cols-[1fr_1.2fr] gap-8 items-center">
              <div>
                <h2 className="f-display text-[30px] sm:text-[40px]">
                  {L("আপনার ব্যবসা তালিকায় নেই?", "Don’t see your business?")}
                </h2>
                <p className="mt-3 text-[15.5px] text-white/65">
                  {L("সমস্যা নেই। যেকোনো টেমপ্লেট আপনার পণ্য, নাম আর রং অনুযায়ী সাজিয়ে নেওয়া যায়। নিচের যেকোনোটা দিয়ে শুরু করুন।", "No problem — every template adapts to your products, name and colours. Start from any of these.")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {EXTRA_FLEXIBLE_NICHES.map((niche) => {
                  const params = new URLSearchParams({ shopName: bn ? niche.sampleShopBn : niche.sampleShopEn, primary: niche.primary, accent: niche.accent });
                  return (
                    <Link
                      key={niche.id}
                      href={`/customize/${niche.baseTemplateSlug}?${params.toString()}`}
                      className="inline-flex items-center gap-2 h-11 rounded-full bg-white/[.07] hover:bg-white/[.14] border border-white/12 pl-3 pr-4 text-[14px] font-semibold transition-colors"
                    >
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: niche.accent }} />
                      {bn ? niche.labelBn : niche.labelEn}
                      <ArrowRight className="h-4 w-4 text-white/50" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

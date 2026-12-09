"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Globe,
  LayoutTemplate,
  MessageCircle,
  MousePointerClick,
  Palette,
  Phone,
  Rocket,
  Send,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Target,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Reveal } from "@/components/ui";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { DomainChecker } from "./DomainChecker";
import { TemplateQuickPreviewModal } from "./TemplateQuickPreviewModal";
import { TemplateCard } from "./TemplateCard";
import { OwnershipCompare } from "./OwnershipCompare";
import type { PublicFaq, PublicFeature, PublicPackage, PublicReview, PublicTemplate } from "@/lib/catalog";
import type { PublicSiteSettings } from "@/lib/settings";
import { formatNumber, formatPrice } from "@/i18n/format";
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

const NICHE_LABEL: Record<string, { bn: string; en: string }> = {
  fashion: { bn: "ফ্যাশন", en: "Fashion" },
  cosmetics: { bn: "বিউটি", en: "Beauty" },
  food: { bn: "হোমমেড ফুড", en: "Food" },
  gadgets: { bn: "গ্যাজেট", en: "Gadgets" },
  jewellery: { bn: "জুয়েলারি", en: "Jewellery" },
  kids: { bn: "কিডস", en: "Kids" },
  grocery: { bn: "গ্রোসারি", en: "Grocery" },
  gifts: { bn: "গিফট", en: "Gifts" },
  footwear: { bn: "জুতা ও ব্যাগ", en: "Footwear" },
  homedecor: { bn: "হোম ডেকোর", en: "Home decor" },
  watches: { bn: "ঘড়ি", en: "Watches" },
  books: { bn: "বই", en: "Books" },
  pharmacy: { bn: "ফার্মেসি", en: "Pharmacy" },
  custom: { bn: "অন্যান্য", en: "Other" },
};

const BRAND_SWATCHES = [
  { p: "#121829", a: "#FF7A30" },
  { p: "#0F3D2E", a: "#E9B44C" },
  { p: "#5B21B6", a: "#F472B6" },
  { p: "#7C2D12", a: "#F59E0B" },
  { p: "#0C4A6E", a: "#22D3EE" },
  { p: "#18181B", a: "#E11D48" },
];

export function HomeView({ settings, templates, packages, features, faqs, reviews }: HomeViewProps) {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const n = (x: number) => formatNumber(x, locale);

  const [previewTemplate, setPreviewTemplate] = React.useState<PublicTemplate | null>(null);
  const [niche, setNiche] = React.useState<string>("all");
  const [openFaq, setOpenFaq] = React.useState<string | null>(faqs[0]?.id ?? null);

  const featureById = React.useMemo(() => new Map(features.map((f) => [f.id, f])), [features]);
  const niches = React.useMemo(() => Array.from(new Set(templates.map((t) => t.shop_type))), [templates]);
  const shown = (niche === "all" ? templates : templates.filter((t) => t.shop_type === niche)).slice(0, 6);
  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, "");
  const minPrice = templates.length ? Math.min(...templates.map((t) => t.base_price)) : 3999;

  return (
    <>
      {previewTemplate ? (
        <TemplateQuickPreviewModal template={previewTemplate} locale={locale} onClose={() => setPreviewTemplate(null)} />
      ) : null}

      <Hero templates={templates} minPrice={minPrice} />

      {/* ───────── Niche marquee ───────── */}
      <section className="border-b border-[#E7E6E1] bg-white">
        <div className="f-container flex items-center gap-6 py-5">
          <p className="hidden md:block shrink-0 text-[12.5px] font-semibold text-slate-500">
            {L("যেকোনো ব্যবসার জন্য তৈরি", "Built for every kind of shop")}
          </p>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
            <div className="flex w-max gap-3 animate-[formaMarquee_40s_linear_infinite]">
              {[...niches, ...niches, ...niches].map((s, i) => (
                <span key={i} className="inline-flex items-center gap-2 rounded-full border border-[#E7E6E1] bg-[#FAFAF7] px-4 h-9 text-[13px] font-semibold text-[#121829] whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF7A30]" />
                  {NICHE_LABEL[s] ? (bn ? NICHE_LABEL[s].bn : NICHE_LABEL[s].en) : s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Templates ───────── */}
      <section id="templates" className="bg-[#FAFAF7] py-20 sm:py-28">
        <div className="f-container">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="f-eyebrow">
                  <LayoutTemplate className="h-4 w-4" /> {L("টেমপ্লেট", "Templates")}
                </span>
                <h2 className="f-display mt-4 text-[34px] sm:text-[52px] text-[#121829]">
                  {L("প্রতিটি ব্যবসার জন্য ", "A distinct design for ")}
                  <span className="f-serif-accent text-[#FF7A30]">{L("আলাদা ডিজাইন", "every business")}</span>
                </h2>
                <p className="mt-4 text-[16px] text-slate-600 leading-relaxed">
                  {L(
                    "শুধু নাম বদলানো না। প্রতিটি টেমপ্লেটের লেআউট, টাইপোগ্রাফি আর কেনাকাটার ধরন সেই ব্যবসার ক্রেতাদের কথা ভেবে বানানো। কার্ডের উপর মাউস রাখলে পুরো পেজ দেখতে পাবেন।",
                    "Not just renamed copies. Each template has its own layout, typography and shopping flow, designed around that niche’s buyers. Hover a card to scroll the full page."
                  )}
                </p>
              </div>
              <Link href="/templates" className="f-btn f-btn-ghost self-start lg:self-auto">
                {L(`সব ${n(templates.length)}টি টেমপ্লেট`, `All ${templates.length} templates`)} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {["all", ...niches].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setNiche(s)}
                className={cn(
                  "shrink-0 h-10 px-4 rounded-full text-[13.5px] font-semibold transition-all cursor-pointer border",
                  niche === s ? "bg-[#121829] text-white border-[#121829]" : "bg-white text-slate-600 border-[#E7E6E1] hover:border-slate-300 hover:text-[#121829]"
                )}
              >
                {s === "all" ? L("সবগুলো", "All") : NICHE_LABEL[s] ? (bn ? NICHE_LABEL[s].bn : NICHE_LABEL[s].en) : s}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((t, i) => (
              <Reveal key={t.id} delayMs={(i % 3) * 80}>
                <TemplateCard template={t} locale={locale} onPreview={setPreviewTemplate} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />

      <LiveStudio templates={templates} />

      <FeatureBento />

      <InboxVsStore />
      <OwnershipCompare proPrice={packages.find((p) => p.slug === "pro")?.price ?? 6000} />

      {/* ───────── Pricing ───────── */}
      <section id="pricing" className="bg-white py-20 sm:py-28 border-t border-[#E7E6E1]">
        <div className="f-container">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto">
              <span className="f-eyebrow justify-center">
                <CreditCard className="h-4 w-4" /> {L("প্যাকেজ", "Pricing")}
              </span>
              <h2 className="f-display mt-4 text-[34px] sm:text-[50px] text-[#121829]">
                {L("একবার পেমেন্ট, ", "Pay once. ")}
                <span className="f-serif-accent text-[#FF7A30]">{L("মাসিক কোনো ফি নেই", "No monthly fees.")}</span>
              </h2>
              <p className="mt-4 text-[16px] text-slate-600">
                {L("আপনার ব্যবসার মাপ অনুযায়ী প্যাকেজ বেছে নিন। পরে যেকোনো সময় ফিচার যোগ করতে পারবেন।", "Choose the package that fits your shop today. Add features any time later.")}
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-3 items-stretch">
            {packages.map((pkg, idx) => {
              const hl = pkg.is_highlighted;
              return (
                <Reveal key={pkg.id} delayMs={idx * 90} className="h-full">
                  <div
                    className={cn(
                      "relative h-full flex flex-col rounded-[28px] p-7 sm:p-8 transition-transform duration-300 hover:-translate-y-1",
                      hl ? "bg-[#121829] text-white shadow-[0_40px_80px_-40px_rgba(18,24,41,.6)]" : "bg-[#FAFAF7] border border-[#E7E6E1] text-[#121829]"
                    )}
                  >
                    {hl ? (
                      <span className="absolute -top-3 left-8 rounded-full bg-[#FF7A30] px-3 py-1 text-[11.5px] font-bold text-white shadow-lg">
                        {L("সবচেয়ে জনপ্রিয়", "Most popular")}
                      </span>
                    ) : null}
                    <h3 className="text-[20px] font-bold">{bn ? pkg.name_bn : pkg.name_en}</h3>
                    <p className={cn("mt-2 text-[14px] leading-relaxed min-h-[44px]", hl ? "text-white/65" : "text-slate-500")}>
                      {bn ? pkg.description_bn : pkg.description_en}
                    </p>
                    <div className="mt-6 flex items-end gap-2">
                      <span className="f-display text-[46px] leading-none">{formatPrice(pkg.price, locale)}</span>
                      <span className={cn("pb-1.5 text-[13px]", hl ? "text-white/55" : "text-slate-500")}>{L("এককালীন", "one-time")}</span>
                    </div>
                    <div className={cn("mt-5 grid grid-cols-3 gap-2 text-center text-[12px] rounded-2xl p-2", hl ? "bg-white/5" : "bg-white border border-[#E7E6E1]")}>
                      <div>
                        <p className="font-bold text-[15px]">{n(pkg.delivery_days)}</p>
                        <p className={hl ? "text-white/55" : "text-slate-500"}>{L("দিনে ডেলিভারি", "day delivery")}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[15px]">{n(pkg.included_feature_limit)}</p>
                        <p className={hl ? "text-white/55" : "text-slate-500"}>{L("ফিচার", "features")}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[15px]">{pkg.after_service_months ? n(pkg.after_service_months) : "—"}</p>
                        <p className={hl ? "text-white/55" : "text-slate-500"}>{L("মাস সাপোর্ট", "mo. support")}</p>
                      </div>
                    </div>
                    <p className={cn("mt-4 text-[13px] font-semibold flex items-center gap-2", hl ? "text-[#FFB37E]" : "text-[#C2410C]")}>
                      <Globe className="h-4 w-4" />
                      {pkg.includes_domain
                        ? L("নিজস্ব ডোমেইন ফ্রি", "Custom domain included")
                        : L(`ডোমেইন যোগ করুন ${formatPrice(pkg.domain_addon_price || 1000, locale)}-এ`, `Add a domain for ${formatPrice(pkg.domain_addon_price || 1000, locale)}`)}
                    </p>
                    <ul className={cn("mt-6 space-y-3 text-[14px] flex-1 pt-6 border-t", hl ? "border-white/10" : "border-[#E7E6E1]")}>
                      {pkg.featureIds.slice(0, 7).map((fid) => {
                        const f = featureById.get(fid);
                        if (!f) return null;
                        return (
                          <li key={fid} className="flex items-start gap-3">
                            <span className={cn("mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0", hl ? "bg-[#FF7A30]" : "bg-[#121829]")}>
                              <Check className="h-3 w-3 text-white" strokeWidth={3} />
                            </span>
                            <span className={hl ? "text-white/85" : "text-slate-700"}>{bn ? f.name_bn : f.name_en}</span>
                          </li>
                        );
                      })}
                    </ul>
                    <Link href="/templates" className={cn("f-btn mt-8 w-full", hl ? "f-btn-primary" : "f-btn-dark")}>
                      {L("টেমপ্লেট বেছে শুরু করুন", "Pick a template to start")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-center text-[14px] text-slate-500">
            <Link href="/pricing" className="font-semibold text-[#121829] underline underline-offset-4 decoration-[#FF7A30] decoration-2">
              {L("সব প্যাকেজ ও অ্যাড-অন তুলনা করুন", "Compare packages & add-ons in detail")}
            </Link>
          </p>
        </div>
      </section>

      {/* ───────── Domain ───────── */}
      <section id="domain-checker" className="bg-[#FAFAF7] py-20 sm:py-24 border-t border-[#E7E6E1]">
        <div className="f-container grid lg:grid-cols-[1fr_1.3fr] gap-10 items-center">
          <Reveal>
            <span className="f-eyebrow">
              <Globe className="h-4 w-4" /> {L("ডোমেইন", "Domain")}
            </span>
            <h2 className="f-display mt-4 text-[32px] sm:text-[44px] text-[#121829]">
              {L("আপনার দোকানের নিজস্ব ঠিকানা", "Claim your shop’s own address")}
            </h2>
            <p className="mt-4 text-[16px] text-slate-600 leading-relaxed">
              {L(".com, .com.bd, .shop সহ যেকোনো ডোমেইন খালি আছে কিনা এখনই দেখে নিন। প্রো ও আল্ট্রা প্যাকেজে ডোমেইন ফ্রি।", "Check .com, .com.bd, .shop and more instantly. Domains are free with Pro and Ultra.")}
            </p>
          </Reveal>
          <Reveal delayMs={100}>
            <div className="rounded-[28px] bg-white border border-[#E7E6E1] p-2 shadow-[0_30px_60px_-40px_rgba(18,24,41,.3)]">
              <DomainChecker variant="bare" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Reviews ───────── */}
      {reviews.length > 0 ? (
        <section className="bg-white py-20 sm:py-24 border-t border-[#E7E6E1]">
          <div className="f-container">
            <Reveal>
              <h2 className="f-display text-[32px] sm:text-[44px] text-[#121829] max-w-xl">
                {L("যারা ইতিমধ্যে ", "Sellers already ")}
                <span className="f-serif-accent text-[#FF7A30]">{L("ওয়েবসাইট পেয়েছেন", "growing with Forma")}</span>
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.map((r, i) => (
                <Reveal key={r.id} delayMs={i * 80}>
                  <figure className="h-full rounded-[24px] bg-[#FAFAF7] border border-[#E7E6E1] p-7 flex flex-col">
                    <div className="flex gap-0.5 text-[#FF7A30]">
                      {Array.from({ length: r.rating }).map((_, k) => (
                        <Star key={k} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-4 text-[15px] text-slate-700 leading-relaxed flex-1">“{bn ? r.body_bn : r.body_en}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <span className="h-10 w-10 rounded-full bg-[#121829] text-white flex items-center justify-center font-bold">{r.name.slice(0, 1)}</span>
                      <span>
                        <span className="block text-[14px] font-bold text-[#121829]">{r.name}</span>
                        <span className="block text-[12.5px] text-slate-500">{r.business}</span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="bg-white py-20 sm:py-28 border-t border-[#E7E6E1]">
        <div className="f-container grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <span className="f-eyebrow">{L("প্রশ্ন ও উত্তর", "FAQ")}</span>
            <h2 className="f-display mt-4 text-[32px] sm:text-[44px] text-[#121829]">{L("যা জানতে চান", "Questions, answered")}</h2>
            <p className="mt-4 text-[15px] text-slate-600">{L("আরো কিছু জানার থাকলে সরাসরি কথা বলুন, আমরা দ্রুত উত্তর দিই।", "Still unsure? Talk to us directly — we reply fast.")}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {cleanWa ? (
                <a href={`https://wa.me/${cleanWa}`} target="_blank" rel="noreferrer" onClick={() => trackContactClick("whatsapp")} className="f-btn f-btn-dark h-11 text-[13.5px]">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              ) : null}
              {settings.messengerUrl ? (
                <a href={settings.messengerUrl} target="_blank" rel="noreferrer" onClick={() => trackContactClick("messenger")} className="f-btn f-btn-ghost h-11 text-[13.5px]">
                  <Send className="h-4 w-4" /> Messenger
                </a>
              ) : null}
              {settings.phone ? (
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} onClick={() => trackContactClick("phone")} className="f-btn f-btn-ghost h-11 text-[13.5px]">
                  <Phone className="h-4 w-4" /> {settings.phone}
                </a>
              ) : null}
            </div>
          </Reveal>
          <div className="border-t border-[#E7E6E1]">
            {faqs.map((f) => {
              const open = openFaq === f.id;
              return (
                <div key={f.id} className="border-b border-[#E7E6E1]">
                  <button type="button" onClick={() => setOpenFaq(open ? null : f.id)} aria-expanded={open} className="w-full flex items-center justify-between gap-6 py-5 text-left cursor-pointer group">
                    <span className="text-[16px] font-semibold text-[#121829] group-hover:text-[#C2410C] transition-colors">{bn ? f.question_bn : f.question_en}</span>
                    <span className={cn("h-8 w-8 shrink-0 rounded-full border border-[#E7E6E1] flex items-center justify-center transition-all", open && "bg-[#121829] border-[#121829] text-white rotate-180")}>
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>
                  <div className={cn("grid transition-all duration-300", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-12 text-[15px] text-slate-600 leading-relaxed">{bn ? f.answer_bn : f.answer_en}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Final CTA ───────── */}
      <section className="bg-white pb-20 sm:pb-28">
        <div className="f-container">
          <div className="relative overflow-hidden rounded-[36px] f-hero-bg f-noise px-6 py-16 sm:px-16 sm:py-20 text-center">
            <div className="absolute inset-0 f-grid-lines opacity-60" />
            <div className="relative">
              <h2 className="f-display mx-auto max-w-3xl text-[34px] sm:text-[56px] text-white">
                {L("আজই শুরু করুন, ", "Start today. ")}
                <span className="f-gradient-text">{L("কয়েক দিনেই অনলাইনে", "Live in days.")}</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[16px] text-white/65">
                {L("টেমপ্লেট বাছাই আর কাস্টমাইজ করতে ৫ মিনিট লাগে। বাকি সব কাজ আমাদের।", "Picking and customizing takes 5 minutes. We handle everything else.")}
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link href="/templates" className="f-btn f-btn-primary h-[52px] px-7 text-[15px]">
                  {L("টেমপ্লেট দেখুন", "Browse templates")} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/track" className="f-btn f-btn-glass h-[52px] px-7 text-[15px]">
                  {L("অর্ডার ট্র্যাক করুন", "Track an order")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ═════════════════════════ HERO ═════════════════════════ */
function Hero({ templates, minPrice }: { templates: PublicTemplate[]; minPrice: number }) {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const order = ["fashion", "gadgets", "cosmetics", "luxury", "food", "jewellery", "footwear", "kids"];
  const heroTemplates = React.useMemo(() => {
    const sorted = [...templates].sort((a, b) => {
      const ia = order.indexOf(a.shop_type);
      const ib = order.indexOf(b.shop_type);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return sorted.slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templates]);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || heroTemplates.length < 2) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % heroTemplates.length), 4200);
    return () => window.clearInterval(id);
  }, [paused, heroTemplates.length]);

  const toasts = [
    { icon: ShoppingBag, title: L("নতুন অর্ডার এসেছে", "New order received"), sub: L("৳২,৪৫০ · মিরপুর, ঢাকা", "৳2,450 · Mirpur, Dhaka"), tint: "#22C55E" },
    { icon: CheckCircle2, title: L("বিকাশ পেমেন্ট ভেরিফাইড", "bKash payment verified"), sub: L("TrxID মিলেছে · অটো", "TrxID matched · auto"), tint: "#E2136E" },
    { icon: Truck, title: L("ডেলিভারি চার্জ যোগ হয়েছে", "Delivery fee applied"), sub: L("ঢাকার বাইরে · ৳১৩০", "Outside Dhaka · ৳130"), tint: "#FF7A30" },
  ];
  const [toast, setToast] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => setToast((x) => (x + 1) % toasts.length), 3600);
    return () => window.clearInterval(id);
  }, [toasts.length]);
  const T = toasts[toast];

  return (
    <section className="relative overflow-hidden f-hero-bg f-noise text-white">
      <div className="absolute inset-0 f-grid-lines" />
      <div className="relative f-container pt-16 sm:pt-24 pb-10">
        <div className="mx-auto max-w-5xl text-center">
          <div className="f-rise inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[.06] px-1.5 py-1.5 pr-4 text-[13px] text-white/80 backdrop-blur">
            <span className="rounded-full bg-[#FF7A30] px-2.5 py-0.5 text-[11.5px] font-bold text-white">{L("নতুন", "New")}</span>
            {L("প্রতিটি নিশের জন্য আলাদা টেমপ্লেট ডিজাইন", "Unique designs for every niche")}
          </div>
          <h1 className="f-display f-rise mt-7 text-[40px] sm:text-[64px] lg:text-[76px] text-white" style={{ animationDelay: "80ms" }}>
            {L("আপনার নিজের অনলাইন স্টোর,", "Your own online store,")}
            <br />
            <span className="f-gradient-text">{L("ডিজাইন আপনার, বানাবো আমরা", "designed by you, built by us")}</span>
          </h1>
          <p className="f-rise mx-auto mt-6 max-w-2xl text-[16.5px] sm:text-[18px] leading-relaxed text-white/65" style={{ animationDelay: "160ms" }}>
            {L(
              "টেমপ্লেট বেছে নিন, দোকানের নাম আর রং বসিয়ে লাইভ দেখুন, প্রয়োজনীয় ফিচার বাছাই করে অর্ডার দিন। বিকাশ-নগদ পেমেন্ট, ডেলিভারি চার্জ, অর্ডার ম্যানেজমেন্ট সহ পূর্ণ ওয়েবসাইট আমরা বানিয়ে হস্তান্তর করব।",
              "Pick a template, see it live with your shop name and colours, choose features and order. We build and hand over a complete store with bKash/Nagad payments, delivery charges and order management."
            )}
          </p>
          <div className="f-rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "240ms" }}>
            <Link href="/templates" className="f-btn f-btn-primary h-[54px] px-7 text-[15.5px]">
              {L("টেমপ্লেট দেখুন", "Browse templates")} <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how-it-works" className="f-btn f-btn-glass h-[54px] px-7 text-[15.5px]">
              {L("কীভাবে কাজ করে", "How it works")}
            </a>
          </div>
          <div className="f-rise mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[13.5px] text-white/60" style={{ animationDelay: "320ms" }}>
            {[
              L(`শুরু ${formatPrice(minPrice, locale)} থেকে`, `From ${formatPrice(minPrice, locale)}`),
              L("৩–৭ দিনে লাইভ", "Live in 3–7 days"),
              L("মাসিক ফি শূন্য", "Zero monthly fee"),
            ].map((x) => (
              <span key={x} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FF7A30]" strokeWidth={3} /> {x}
              </span>
            ))}
          </div>
        </div>

        {/* Showcase */}
        <div className="relative mx-auto mt-16 max-w-[1100px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {/* tabs */}
          <div className="mb-5 flex justify-center gap-1.5 flex-wrap">
            {heroTemplates.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "relative h-9 overflow-hidden rounded-full px-4 text-[13px] font-semibold transition-colors cursor-pointer",
                  active === i ? "bg-white text-[#121829]" : "bg-white/[.06] text-white/70 hover:bg-white/10 border border-white/10"
                )}
              >
                {NICHE_LABEL[t.shop_type] ? (bn ? NICHE_LABEL[t.shop_type].bn : NICHE_LABEL[t.shop_type].en) : t.name_en}
                {active === i && !paused ? (
                  <span key={`bar-${active}`} className="absolute left-0 bottom-0 h-[2px] bg-[#FF7A30] animate-[fProgress_4.2s_linear_forwards]" />
                ) : null}
              </button>
            ))}
          </div>

          <div className="relative">
            <div className="absolute -inset-x-10 -bottom-10 top-10 bg-[#FF7A30]/20 blur-[90px] rounded-full pointer-events-none" />
            <div className="relative rounded-[22px] border border-white/15 bg-white/[.06] p-2 backdrop-blur shadow-[0_50px_120px_-30px_rgba(0,0,0,.7)]">
              <div className="rounded-[16px] overflow-hidden bg-white">
                <div className="flex items-center gap-2 px-4 h-9 bg-[#F3F2EE] border-b border-black/5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                  <div className="mx-auto flex items-center gap-1.5 rounded-md bg-white px-3 h-6 text-[11px] text-slate-500 w-[260px] justify-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {heroTemplates[active]?.slug.split("-")[0]}.com.bd
                  </div>
                </div>
                <div className="relative" style={{ aspectRatio: "16 / 9" }}>
                  {heroTemplates.map((t, i) => (
                    <div
                      key={t.id}
                      className={cn("sf-hover absolute inset-0 transition-all duration-700", i === active ? "opacity-100 scale-100" : "opacity-0 scale-[1.015] pointer-events-none")}
                    >
                      <TemplatePreview template={t} locale={locale} mode="thumbnail" thumbAspect={16 / 9} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* floating: phone */}
            <div className="hidden lg:block absolute -right-14 bottom-[-40px] w-[200px] f-float">
              <div className="rounded-[30px] bg-[#0B0F1C] p-2 border border-white/15 shadow-2xl">
                <div className="rounded-[23px] overflow-hidden bg-white relative" style={{ aspectRatio: "9/18.5" }}>
                  {heroTemplates[active] ? (
                    <PhoneMini template={heroTemplates[active]} />
                  ) : null}
                </div>
              </div>
            </div>

            {/* floating: toast */}
            <div className="hidden md:block absolute -left-10 top-24">
              <div key={toast} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#121829] shadow-[0_20px_50px_-15px_rgba(0,0,0,.5)] animate-[fToast_3.6s_ease_both] w-[250px]">
                <span className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${T.tint}1A`, color: T.tint }}>
                  <T.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-bold truncate">{T.title}</span>
                  <span className="block text-[12px] text-slate-500 truncate">{T.sub}</span>
                </span>
              </div>
            </div>

            {/* floating: stats */}
            <div className="hidden lg:block absolute -left-16 bottom-16 rounded-2xl bg-[#121829]/90 border border-white/10 backdrop-blur px-5 py-4 w-[220px] shadow-2xl f-float" style={{ animationDelay: "1.5s" }}>
              <p className="text-[11.5px] text-white/55">{L("আজকের বিক্রি", "Today’s sales")}</p>
              <p className="text-[24px] font-bold mt-0.5">{formatPrice(18640, locale)}</p>
              <div className="mt-3 flex items-end gap-1 h-10">
                {[30, 45, 38, 60, 52, 75, 90].map((h, i) => (
                  <span key={i} className="flex-1 rounded-sm bg-gradient-to-t from-[#FF7A30] to-[#FFB37E]" style={{ height: `${h}%`, opacity: 0.45 + i * 0.08 }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative h-24 bg-gradient-to-b from-transparent to-[#0B1020]/0" />
    </section>
  );
}

function PhoneMini({ template }: { template: PublicTemplate }) {
  const { locale } = useLanguage();
  return (
    <div className="absolute inset-0">
      <TemplatePreview template={template} locale={locale} mode="thumbnail" viewport="phone" thumbAspect={9 / 18.5} scrollOnHover={false} />
    </div>
  );
}

/* ═════════════════════════ HOW IT WORKS ═════════════════════════ */
function HowItWorks() {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % 3), 3800);
    return () => window.clearInterval(id);
  }, []);
  const steps = [
    { icon: MousePointerClick, t: L("টেমপ্লেট বাছাই", "Choose a template"), d: L("আপনার ব্যবসার ধরন অনুযায়ী ডিজাইন বেছে নিন, লাইভ প্রিভিউতে ঘুরে দেখুন।", "Pick the design made for your niche and click through its live preview.") },
    { icon: Palette, t: L("নিজের মতো সাজান", "Make it yours"), d: L("দোকানের নাম, লোগো, রং, ক্যাটাগরি, পণ্য আর ফিচার, সব ফোন থেকেই সেট করুন।", "Set your name, logo, colours, categories, products and features — right from your phone.") },
    { icon: Rocket, t: L("আমরা বানিয়ে দিই", "We build & launch"), d: L("অর্ডার কনফার্ম হলে আমাদের টিম পুরো সাইট বানিয়ে, ডোমেইনে লাইভ করে আপনার হাতে দেবে।", "Once confirmed, our team builds the full site, puts it live on your domain and hands it over.") },
  ];
  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-28 border-t border-[#E7E6E1]">
      <div className="f-container">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <span className="f-eyebrow justify-center">{L("কীভাবে কাজ করে", "How it works")}</span>
            <h2 className="f-display mt-4 text-[34px] sm:text-[50px] text-[#121829]">
              {L("তিন ধাপে ", "Three steps to ")}
              <span className="f-serif-accent text-[#FF7A30]">{L("নিজের ওয়েবসাইট", "your own store")}</span>
            </h2>
          </div>
        </Reveal>
        <div className="mt-14 grid lg:grid-cols-[1fr_1.25fr] gap-8 items-stretch">
          <div className="flex flex-col gap-3">
            {steps.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStep(i)}
                className={cn(
                  "relative text-left rounded-[22px] p-6 border transition-all duration-500 cursor-pointer overflow-hidden",
                  step === i ? "bg-[#121829] border-[#121829] text-white shadow-[0_30px_60px_-30px_rgba(18,24,41,.6)]" : "bg-[#FAFAF7] border-[#E7E6E1] text-[#121829] hover:border-slate-300"
                )}
              >
                <div className="flex items-start gap-4">
                  <span className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors", step === i ? "bg-[#FF7A30] text-white" : "bg-white border border-[#E7E6E1] text-[#121829]")}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className={cn("text-[12px] font-bold", step === i ? "text-[#FFB37E]" : "text-slate-400")}>{L(`ধাপ ${formatNumber(i + 1, locale)}`, `Step ${i + 1}`)}</p>
                    <p className="text-[19px] font-bold mt-0.5">{s.t}</p>
                    <p className={cn("text-[14.5px] mt-2 leading-relaxed", step === i ? "text-white/70" : "text-slate-500")}>{s.d}</p>
                  </div>
                </div>
                {step === i ? <span key={`p${step}`} className="absolute left-0 bottom-0 h-[3px] bg-[#FF7A30] animate-[fProgress_3.8s_linear_forwards]" /> : null}
              </button>
            ))}
          </div>
          <div className="relative rounded-[28px] bg-[#F3F2EE] border border-[#E7E6E1] overflow-hidden min-h-[420px]">
            <div className="absolute inset-0 forma-grid-bg opacity-60" />
            {/* Step 1 visual */}
            <div className={cn("absolute inset-0 p-8 grid grid-cols-3 gap-3 content-center transition-all duration-700", step === 0 ? "opacity-100" : "opacity-0 translate-y-4 pointer-events-none")}>
              {["#F6F1EA", "#07090F", "#FBF6F4", "#FFF8EE", "#0D0C0A", "#F4F7F1"].map((bg, i) => (
                <div key={i} className={cn("rounded-xl border border-black/5 overflow-hidden shadow-sm transition-all duration-500", i === 1 ? "ring-4 ring-[#FF7A30] scale-105" : "")} style={{ background: bg, aspectRatio: "4/3.2" }}>
                  <div className="h-3 bg-black/10" />
                  <div className="p-2 space-y-1.5">
                    <div className="h-2 w-2/3 rounded-full" style={{ background: i % 3 === 1 ? "rgba(255,255,255,.4)" : "rgba(0,0,0,.18)" }} />
                    <div className="h-2 w-1/2 rounded-full" style={{ background: i % 3 === 1 ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.1)" }} />
                    <div className="grid grid-cols-3 gap-1 pt-2">
                      {[0, 1, 2].map((k) => (
                        <div key={k} className="aspect-square rounded" style={{ background: ["#FF7A30", "#121829", "#E9B44C", "#F472B6", "#22D3EE", "#16A34A"][(i + k) % 6], opacity: 0.6 }} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Step 2 visual */}
            <div className={cn("absolute inset-0 p-8 flex items-center justify-center transition-all duration-700", step === 1 ? "opacity-100" : "opacity-0 translate-y-4 pointer-events-none")}>
              <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-black/5 p-5 space-y-4">
                <div>
                  <p className="text-[12px] font-semibold text-slate-500 mb-1.5">{L("দোকানের নাম", "Shop name")}</p>
                  <div className="h-11 rounded-xl border-2 border-[#FF7A30] px-3 flex items-center text-[15px] font-semibold text-[#121829]">
                    {L("রঙিন বুটিক", "Rongin Boutique")}
                    <span className="ml-0.5 w-0.5 h-5 bg-[#FF7A30] animate-pulse" />
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-slate-500 mb-1.5">{L("ব্র্যান্ড কালার", "Brand colours")}</p>
                  <div className="flex gap-2">
                    {BRAND_SWATCHES.map((s, i) => (
                      <span key={i} className={cn("h-9 w-9 rounded-full ring-offset-2", i === 2 ? "ring-2 ring-[#121829]" : "")} style={{ background: `linear-gradient(135deg, ${s.p} 50%, ${s.a} 50%)` }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-slate-500 mb-1.5">{L("ফিচার", "Features")}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {[L("বিকাশ পেমেন্ট", "bKash"), L("কুপন কোড", "Coupons"), L("ফ্ল্যাশ সেল", "Flash sale"), "Meta Pixel"].map((f, i) => (
                      <span key={f} className={cn("h-8 px-3 rounded-full text-[12.5px] font-semibold flex items-center gap-1", i < 3 ? "bg-[#121829] text-white" : "bg-slate-100 text-slate-500")}>
                        {i < 3 ? <Check className="h-3 w-3" /> : null} {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {/* Step 3 visual */}
            <div className={cn("absolute inset-0 p-8 flex items-center justify-center transition-all duration-700", step === 2 ? "opacity-100" : "opacity-0 translate-y-4 pointer-events-none")}>
              <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-black/5 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[14px] font-bold text-[#121829]">{L("অর্ডার #FM-2481", "Order #FM-2481")}</p>
                  <span className="text-[11.5px] font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">{L("লাইভ হয়েছে", "Live")}</span>
                </div>
                <div className="mt-5 space-y-4">
                  {[L("অর্ডার ও পেমেন্ট কনফার্ম", "Order & payment confirmed"), L("ডিজাইন ও ডেভেলপমেন্ট", "Design & build"), L("পণ্য ও কনটেন্ট যোগ", "Products & content added"), L("ডোমেইনে লাইভ, হস্তান্তর", "Live on domain, handed over")].map((x, i) => (
                    <div key={x} className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-full bg-[#121829] flex items-center justify-center shrink-0">
                        <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                      </span>
                      <span className="text-[14px] text-[#121829] flex-1">{x}</span>
                      <span className="text-[11.5px] text-slate-400">{L(`দিন ${formatNumber(i + 1, locale)}`, `Day ${i + 1}`)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═════════════════════════ LIVE STUDIO ═════════════════════════ */
function LiveStudio({ templates }: { templates: PublicTemplate[] }) {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const [idx, setIdx] = React.useState(0);
  const [name, setName] = React.useState("");
  const [sw, setSw] = React.useState(0);
  const tpl = templates[idx] ?? templates[0];
  const config = React.useMemo(
    () => ({ shopName: name.trim() || undefined, primaryColor: BRAND_SWATCHES[sw].p, accentColor: BRAND_SWATCHES[sw].a }),
    [name, sw]
  );
  if (!tpl) return null;
  const params = new URLSearchParams();
  if (name.trim()) params.set("shopName", name.trim());
  return (
    <section className="relative bg-[#FAFAF7] py-20 sm:py-28 border-t border-[#E7E6E1] overflow-hidden">
      <div className="f-container grid lg:grid-cols-[0.85fr_1.3fr] gap-12 items-center">
        <Reveal>
          <span className="f-eyebrow">
            <Sparkles className="h-4 w-4" /> {L("লাইভ স্টুডিও", "Live studio")}
          </span>
          <h2 className="f-display mt-4 text-[34px] sm:text-[48px] text-[#121829]">
            {L("লিখুন, বদলান, ", "Type it. Tweak it. ")}
            <span className="f-serif-accent text-[#FF7A30]">{L("সাথে সাথে দেখুন", "See it instantly.")}</span>
          </h2>
          <p className="mt-4 text-[16px] text-slate-600 leading-relaxed">
            {L("আপনার দোকানের নাম লিখে একটা রং বেছে নিন। অর্ডার দেওয়ার আগেই নিজের ওয়েবসাইট দেখতে কেমন হবে, এখানেই বুঝে যাবেন।", "Type your shop name and pick a colour. You’ll see exactly how your website looks before you ever place an order.")}
          </p>
          <div className="mt-8 space-y-5">
            <div>
              <label className="text-[13px] font-semibold text-slate-600" htmlFor="studio-name">
                {L("দোকানের নাম", "Shop name")}
              </label>
              <input
                id="studio-name"
                value={name}
                maxLength={28}
                onChange={(e) => setName(e.target.value)}
                placeholder={L("যেমন: আড়ং হাউস", "e.g. Aarong House")}
                className="mt-2 w-full h-[52px] rounded-2xl border border-[#E7E6E1] bg-white px-4 text-[16px] font-semibold text-[#121829] outline-none focus:border-[#FF7A30] focus:ring-4 focus:ring-[#FF7A30]/15 transition"
              />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-600">{L("ব্র্যান্ড কালার", "Brand colours")}</p>
              <div className="mt-2 flex gap-2.5">
                {BRAND_SWATCHES.map((s, i) => (
                  <button key={i} type="button" onClick={() => setSw(i)} aria-label={`colour ${i + 1}`} className={cn("h-10 w-10 rounded-full cursor-pointer ring-offset-2 ring-offset-[#FAFAF7] transition", sw === i ? "ring-2 ring-[#121829] scale-110" : "hover:scale-105")} style={{ background: `linear-gradient(135deg, ${s.p} 50%, ${s.a} 50%)` }} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-600">{L("টেমপ্লেট", "Template")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {templates.slice(0, 8).map((t, i) => (
                  <button key={t.id} type="button" onClick={() => setIdx(i)} className={cn("h-9 px-3.5 rounded-full text-[13px] font-semibold border cursor-pointer transition", idx === i ? "bg-[#121829] text-white border-[#121829]" : "bg-white border-[#E7E6E1] text-slate-600 hover:border-slate-300")}>
                    {NICHE_LABEL[t.shop_type] ? (bn ? NICHE_LABEL[t.shop_type].bn : NICHE_LABEL[t.shop_type].en) : t.name_en}
                  </button>
                ))}
              </div>
            </div>
            <Link href={`/customize/${tpl.slug}${params.toString() ? `?${params}` : ""}`} className="f-btn f-btn-primary h-[52px] px-7">
              {L("এই ডিজাইন দিয়ে শুরু করুন", "Start with this design")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <Reveal delayMs={120}>
          <div className="sf-hover relative rounded-[24px] bg-white border border-[#E7E6E1] p-2 shadow-[0_40px_90px_-40px_rgba(18,24,41,.45)]">
            <div className="flex items-center gap-1.5 px-3 h-8">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              <span className="ml-auto mr-auto text-[11px] text-slate-400">
                {(name.trim() || tpl.slug.split("-")[0]).toLowerCase().replace(/\s+/g, "")}.com.bd
              </span>
            </div>
            <div className="rounded-[16px] overflow-hidden ring-1 ring-black/5">
              <TemplatePreview template={tpl} locale={locale} mode="thumbnail" config={config} thumbAspect={16 / 10.5} />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ═════════════════════════ FEATURES ═════════════════════════ */
function FeatureBento() {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  return (
    <section className="relative overflow-hidden f-hero-bg f-noise py-20 sm:py-28 text-white">
      <div className="absolute inset-0 f-grid-lines opacity-50" />
      <div className="relative f-container">
        <Reveal>
          <div className="max-w-2xl">
            <span className="f-eyebrow text-[#FFB37E]">
              <Zap className="h-4 w-4" /> {L("প্রতিটি সাইটে যা থাকছে", "Included in every store")}
            </span>
            <h2 className="f-display mt-4 text-[34px] sm:text-[50px]">
              {L("শুধু সুন্দর না, ", "Not just pretty. ")}
              <span className="f-gradient-text">{L("বিক্রির জন্য তৈরি", "Built to sell.")}</span>
            </h2>
            <p className="mt-4 text-[16px] text-white/60">
              {L("বাংলাদেশের অনলাইন ব্যবসার আসল প্রয়োজন মাথায় রেখে প্রতিটি ফিচার বানানো।", "Every feature is shaped around how online selling actually works in Bangladesh.")}
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-6">
          <Reveal className="md:col-span-4">
            <div className="h-full rounded-[26px] border border-white/10 bg-white/[.04] p-7 overflow-hidden relative">
              <ShoppingBag className="h-6 w-6 text-[#FF7A30]" />
              <h3 className="mt-4 text-[22px] font-bold">{L("পূর্ণ অর্ডার সিস্টেম", "A complete order system")}</h3>
              <p className="mt-2 text-[14.5px] text-white/60 max-w-md">{L("ক্রেতা নিজেই পণ্য দেখে, কার্টে নিয়ে, চেকআউট করে অর্ডার দেবে। ইনবক্সে বারবার দাম বলার দিন শেষ।", "Shoppers browse, add to cart and check out on their own. No more quoting prices in the inbox.")}</p>
              <div className="mt-7 grid grid-cols-3 gap-3 max-w-lg">
                {[
                  [L("অর্ডার", "Orders"), "128", "+18%"],
                  [L("বিক্রি", "Revenue"), "৳২.৪ল", "+24%"],
                  [L("কনভার্শন", "Conversion"), "৩.৮%", "+0.6"],
                ].map(([a, b, c]) => (
                  <div key={a} className="rounded-2xl bg-white/[.06] border border-white/10 p-4">
                    <p className="text-[11.5px] text-white/50">{a}</p>
                    <p className="text-[22px] font-bold mt-1">{bn ? b : b.replace("৳২.৪ল", "৳2.4L").replace("৩.৮%", "3.8%")}</p>
                    <p className="text-[11.5px] text-green-400 font-semibold">{c}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delayMs={80}>
            <div className="h-full rounded-[26px] border border-white/10 bg-gradient-to-br from-[#E2136E]/25 to-transparent p-7">
              <CreditCard className="h-6 w-6 text-[#FF7AB0]" />
              <h3 className="mt-4 text-[20px] font-bold">{L("বিকাশ, নগদ, ক্যাশ অন ডেলিভারি", "bKash, Nagad & COD")}</h3>
              <p className="mt-2 text-[14px] text-white/60">{L("TrxID দিয়ে পেমেন্ট যাচাই, আর সব ক্রেতার জন্য ক্যাশ অন ডেলিভারি।", "Payment checks by TrxID, plus cash on delivery for everyone.")}</p>
              <div className="mt-6 flex gap-2">
                {["bKash", "Nagad", "Rocket", "COD"].map((x) => (
                  <span key={x} className="h-8 px-3 rounded-lg bg-white/10 text-[12px] font-bold flex items-center">
                    {x}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
          {[
            { i: Truck, t: L("ঢাকা / ঢাকার বাইরে ডেলিভারি চার্জ", "Inside/outside Dhaka delivery"), d: L("এলাকা অনুযায়ী অটোমেটিক ডেলিভারি চার্জ যোগ হয়।", "Delivery fees calculated by zone automatically.") },
            { i: Target, t: L("Meta Pixel + Conversion API", "Meta Pixel + Conversion API"), d: L("ফেসবুক অ্যাডের প্রতিটি টাকার হিসাব নির্ভুলভাবে পাবেন।", "Track every taka of your Facebook ads accurately.") },
            { i: Smartphone, t: L("মোবাইলে সুপার ফাস্ট", "Fast on any phone"), d: L("আপনার বেশিরভাগ ক্রেতা আসে মোবাইল থেকে, তাই মোবাইলের জন্যই বানানো।", "Most of your buyers are on mobile — so it’s built mobile-first.") },
            { i: BarChart3, t: L("সেলার ড্যাশবোর্ড", "Seller dashboard"), d: L("অর্ডার, স্টক, ক্রেতা আর বিক্রি এক জায়গায় ম্যানেজ করুন।", "Manage orders, stock, customers and sales in one place.") },
          ].map((f, i) => (
            <Reveal key={i} className="md:col-span-3 lg:col-span-3" delayMs={i * 60}>
              <div className="h-full rounded-[26px] border border-white/10 bg-white/[.04] p-7 flex gap-5 hover:bg-white/[.07] transition-colors">
                <span className="h-12 w-12 rounded-2xl bg-white/[.08] border border-white/10 flex items-center justify-center shrink-0">
                  <f.i className="h-5 w-5 text-[#FFB37E]" />
                </span>
                <div>
                  <h3 className="text-[18px] font-bold">{f.t}</h3>
                  <p className="mt-1.5 text-[14px] text-white/60 leading-relaxed">{f.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═════════════════════════ INBOX vs STORE ═════════════════════════ */
function InboxVsStore() {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const rows = [
    [L("দাম জানতে ইনবক্সে অপেক্ষা", "Customers wait in the inbox for prices"), L("সব পণ্যের দাম ও স্টক সবসময় দেখা যায়", "Prices and stock always visible")],
    [L("রাত জেগে মেসেজের উত্তর", "Replying to messages late at night"), L("ঘুমের মধ্যেও ২৪/৭ অর্ডার আসে", "Orders come in 24/7, even while you sleep")],
    [L("ঠিকানা আর ফোন নম্বর হাতে লেখা", "Copying addresses by hand"), L("সব তথ্যসহ গোছানো অর্ডার লিস্ট", "Organised orders with every detail")],
    [L("পেজ বন্ধ হলে সব শেষ", "Lose the page, lose everything"), L("নিজের ডোমেইন, নিজের ব্র্যান্ড", "Your own domain, your own brand")],
  ];
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="f-container">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <span className="f-eyebrow justify-center">{L("কেন ওয়েবসাইট", "Why a website")}</span>
            <h2 className="f-display mt-4 text-[34px] sm:text-[48px] text-[#121829]">
              {L("ফেসবুক পেজ একা ", "Your Facebook page alone ")}
              <span className="f-serif-accent text-[#FF7A30]">{L("যথেষ্ট না", "isn’t enough")}</span>
            </h2>
          </div>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          <Reveal>
            <div className="h-full rounded-[26px] bg-[#FAFAF7] border border-[#E7E6E1] p-7">
              <p className="text-[13px] font-bold text-slate-400 uppercase tracking-wider">{L("শুধু ফেসবুক পেজ", "Facebook page only")}</p>
              <ul className="mt-6 space-y-4">
                {rows.map((r) => (
                  <li key={r[0]} className="flex items-start gap-3 text-[15px] text-slate-500">
                    <span className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      <X className="h-3.5 w-3.5 text-slate-500" strokeWidth={3} />
                    </span>
                    {r[0]}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delayMs={100}>
            <div className="h-full rounded-[26px] bg-[#121829] p-7 text-white relative overflow-hidden">
              <div className="absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#FF7A30]/30 blur-3xl" />
              <p className="relative text-[13px] font-bold text-[#FFB37E] uppercase tracking-wider">{L("Forma ওয়েবসাইট", "With a Forma store")}</p>
              <ul className="relative mt-6 space-y-4">
                {rows.map((r) => (
                  <li key={r[1]} className="flex items-start gap-3 text-[15px]">
                    <span className="h-6 w-6 rounded-full bg-[#FF7A30] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                    </span>
                    {r[1]}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

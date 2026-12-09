"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { trackGaEvent, trackMetaEvent } from "@/lib/analytics";
import type { PublicFeature, PublicTemplate } from "@/lib/catalog";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";

export function TemplateDetailView({ template, features }: { template: PublicTemplate; features: PublicFeature[] }) {
  const { locale, dict } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const [viewport, setViewport] = React.useState<"desktop" | "phone">("desktop");

  React.useEffect(() => {
    if (window.innerWidth < 768) setViewport("phone");
  }, []);

  React.useEffect(() => {
    trackMetaEvent("ViewContent", { content_name: template.slug, content_category: template.shop_type, value: template.base_price, currency: "BDT" });
    trackGaEvent("view_item", {
      currency: "BDT",
      value: template.base_price,
      items: [{ item_id: template.slug, item_name: template.name_en, item_category: template.shop_type }],
    });
  }, [template.slug, template.shop_type, template.base_price, template.name_en]);

  const coreFeatures = features.filter((f) => f.addon_price === 0).slice(0, 8);
  const title = bn ? template.name_bn : template.name_en;

  return (
    <>
      {/* top bar */}
      <section className="border-b border-[#E7E6E1] bg-white">
        <div className="f-container py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0">
            <Link href="/templates" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-500 hover:text-[#121829]">
              <ArrowLeft className="h-4 w-4" /> {dict.templates.detail.backToGallery}
            </Link>
            <div className="mt-2 flex items-center gap-3 flex-wrap">
              <h1 className="f-display text-[30px] sm:text-[40px] text-[#121829]">{title}</h1>
              {template.is_new ? <span className="rounded-full bg-[#121829] text-white px-2.5 py-1 text-[11.5px] font-bold">{dict.templates.newBadge}</span> : null}
              {template.is_featured ? <span className="rounded-full bg-[#FFF1E8] text-[#C2410C] px-2.5 py-1 text-[11.5px] font-bold">{dict.templates.popularBadge}</span> : null}
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex rounded-full border border-[#E7E6E1] bg-[#F5F4F0] p-1">
              {(["desktop", "phone"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setViewport(v)}
                  className={cn("h-9 inline-flex items-center gap-1.5 rounded-full px-4 text-[13px] font-bold cursor-pointer transition", viewport === v ? "bg-white text-[#121829] shadow-sm" : "text-slate-500 hover:text-[#121829]")}
                >
                  {v === "desktop" ? <Monitor className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
                  {v === "desktop" ? dict.templates.detail.desktopView : dict.templates.detail.phoneView}
                </button>
              ))}
            </div>
            <Link href={`/customize/${template.slug}`} className="f-btn f-btn-primary h-11">
              {dict.templates.detail.customizeBtn} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* preview */}
      <section className="bg-[#F3F2EE] py-8 sm:py-12">
        <div className={cn("mx-auto px-4 sm:px-8 transition-all", viewport === "phone" ? "max-w-[420px]" : "max-w-[1240px]")}>
          <DeviceFrame mode={viewport === "phone" ? "phone" : "browser"} urlLabel={`${template.slug.split("-")[0]}.com.bd`}>
            <TemplatePreview template={template} locale={locale} mode="interactive" viewport={viewport} />
          </DeviceFrame>
        </div>
      </section>

      {/* details */}
      <section className="bg-white py-14 sm:py-20 border-t border-[#E7E6E1]">
        <div className="f-container grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="f-eyebrow">
              <Sparkles className="h-4 w-4" /> {dict.templates.shopTypes[template.shop_type] ?? template.shop_type}
            </span>
            <p className="mt-4 text-[18px] leading-relaxed text-slate-700">{bn ? template.description_bn : template.description_en}</p>

            <h2 className="mt-10 text-[15px] font-bold text-[#121829]">{dict.templates.detail.pagesIncluded}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {template.included_pages.map((p) => (
                <span key={p} className="h-9 px-3.5 inline-flex items-center rounded-full border border-[#E7E6E1] bg-[#FAFAF7] text-[13.5px] font-medium text-[#121829]">
                  {dict.templates.detail.pageNames[p] ?? p}
                </span>
              ))}
            </div>

            {coreFeatures.length ? <h2 className="mt-10 text-[15px] font-bold text-[#121829]">{dict.templates.detail.coreFeatures}</h2> : null}
            <ul className="mt-4 grid sm:grid-cols-2 gap-3">
              {coreFeatures.map((f) => (
                <li key={f.id} className="flex items-start gap-3 text-[14.5px] text-slate-700">
                  <span className="mt-0.5 h-5 w-5 rounded-full bg-[#121829] flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </span>
                  {bn ? f.name_bn : f.name_en}
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:sticky lg:top-24 h-max rounded-[28px] bg-[#121829] text-white p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-52 w-52 rounded-full bg-[#FF7A30]/30 blur-3xl" />
            <p className="relative text-[13px] text-white/55">{dict.templates.detail.startingPrice}</p>
            <p className="relative f-display text-[48px] mt-1">{formatPrice(template.base_price, locale)}</p>
            <p className="relative text-[14px] text-white/60">{L("এককালীন · মাসিক কোনো ফি নেই", "One-time · no monthly fees")}</p>
            <ul className="relative mt-6 space-y-3 text-[14.5px] text-white/85">
              {[L("নিজের নাম, লোগো ও রং", "Your name, logo & colours"), L("বিকাশ/নগদ/COD পেমেন্ট", "bKash / Nagad / COD"), L("মোবাইল-ফার্স্ট ডিজাইন", "Mobile-first design"), L("৩–৭ দিনে লাইভ", "Live in 3–7 days"), L("কোনো মাসিক ফি নেই, পুরো ওয়েবসাইট আপনার", "No monthly fee — the whole website is yours")].map((x) => (
                <li key={x} className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-[#FF7A30]" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <Link href={`/customize/${template.slug}`} className="relative f-btn f-btn-primary w-full mt-8 h-[52px]">
              {dict.templates.detail.customizeBtn} <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="relative mt-3 text-center text-[12.5px] text-white/45">{L("কাস্টমাইজ করতে কোনো টাকা লাগে না", "Customizing is free — pay when you order")}</p>
          </aside>
        </div>
      </section>
    </>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import type { Locale } from "@/i18n";
import type { PublicTemplate } from "@/lib/catalog";
import { formatPrice } from "@/i18n/format";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { cn } from "@/lib/utils";

const STYLE_LABEL: Record<string, { bn: string; en: string }> = {
  fashion: { bn: "এডিটোরিয়াল", en: "Editorial" },
  homedecor: { bn: "এডিটোরিয়াল", en: "Editorial" },
  cosmetics: { bn: "সফট বিউটি", en: "Soft beauty" },
  food: { bn: "ওয়ার্ম কিচেন", en: "Warm kitchen" },
  gadgets: { bn: "ডার্ক টেক", en: "Dark tech" },
  jewellery: { bn: "লাক্সারি", en: "Luxury" },
  watches: { bn: "লাক্সারি", en: "Luxury" },
  kids: { bn: "প্লেফুল", en: "Playful" },
  books: { bn: "প্লেফুল", en: "Playful" },
  grocery: { bn: "সুপারশপ", en: "Supershop" },
  gifts: { bn: "কিউরেটেড", en: "Curated" },
  footwear: { bn: "স্ট্রিট", en: "Streetwear" },
  pharmacy: { bn: "ক্লিনিক্যাল", en: "Clinical" },
};

export function TemplateCard({
  template,
  locale,
  onPreview,
  className,
  query,
}: {
  template: PublicTemplate;
  locale: Locale;
  onPreview?: (t: PublicTemplate) => void;
  className?: string;
  /** extra query string for the customize link, e.g. "shopName=…" */
  query?: string;
}) {
  const bn = locale === "bn";
  const style = STYLE_LABEL[template.shop_type];
  return (
    <article
      className={cn(
        "sf-hover group relative flex flex-col rounded-[22px] bg-white border border-[#E7E6E1] p-2.5 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(18,24,41,.35)] hover:border-[#d9d8d2]",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-[16px] bg-[#F3F2EE] ring-1 ring-black/5">
        <div className="flex items-center gap-1.5 px-3 h-7 bg-[#F3F2EE] border-b border-black/5">
          <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
          <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
          <span className="h-2 w-2 rounded-full bg-[#28C840]" />
          <span className="ml-3 text-[10px] text-slate-400 truncate">{template.slug.split("-")[0]}.com.bd</span>
        </div>
        <TemplatePreview template={template} locale={locale} mode="thumbnail" thumbAspect={16 / 11} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {onPreview ? (
          <button
            type="button"
            onClick={() => onPreview(template)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white/95 backdrop-blur text-[12.5px] font-bold text-[#121829] shadow-lg cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" /> {bn ? "লাইভ প্রিভিউ" : "Live preview"}
          </button>
        ) : null}
      </div>
      <div className="px-2.5 pt-4 pb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11.5px] text-slate-500">
            {style ? <span>{bn ? style.bn : style.en}</span> : null}
            {template.is_new ? (
              <span className="rounded-full bg-[#121829] text-white px-2 py-0.5 text-[10px] font-bold">{bn ? "নতুন" : "New"}</span>
            ) : template.is_featured ? (
              <span className="rounded-full bg-[#FFF1E8] text-[#C2410C] px-2 py-0.5 text-[10px] font-bold">{bn ? "জনপ্রিয়" : "Popular"}</span>
            ) : null}
          </div>
          <h3 className="mt-1 text-[16.5px] font-bold text-[#121829] truncate">{bn ? template.name_bn : template.name_en}</h3>
          <p className="mt-1 text-[13px] text-slate-500">
            {bn ? "শুরু " : "From "}
            <span className="font-bold text-[#121829]">{formatPrice(template.base_price, locale)}</span>
          </p>
        </div>
        <Link
          href={`/customize/${template.slug}${query ? `?${query}` : ""}`}
          className="shrink-0 inline-flex items-center gap-1 h-10 pl-4 pr-3 rounded-full bg-[#121829] text-white text-[13px] font-bold hover:bg-[#FF7A30] transition-colors"
        >
          {bn ? "কাস্টমাইজ" : "Customize"} <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Monitor, Smartphone, Sparkles, X } from "lucide-react";
import type { Locale } from "@/i18n";
import type { PublicTemplate } from "@/lib/catalog";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";

export function TemplateQuickPreviewModal({
  template,
  locale,
  onClose,
}: {
  template: PublicTemplate;
  locale: Locale;
  onClose: () => void;
}) {
  const [viewport, setViewport] = React.useState<"desktop" | "phone">("desktop");
  const [customShopName, setCustomShopName] = React.useState("");

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const title = locale === "bn" ? template.name_bn : template.name_en;
  const customizeHref = customShopName.trim()
    ? `/customize/${template.slug}?shopName=${encodeURIComponent(customShopName.trim())}`
    : `/customize/${template.slug}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B101B]/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl rounded-[24px] border border-white/10 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Studio Bar */}
        <div className="bg-[#0B101B] text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF7A30]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "লাইভ স্টোর প্রিভিউ" : "Interactive Live Store Preview"}</span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white truncate">
              {title}{" "}
              <span className="font-mono text-xs text-slate-400 font-semibold">
                · {formatPrice(template.base_price, locale)}
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer transition-colors",
                  viewport === "desktop" ? "bg-white text-[#0B101B]" : "text-white/75 hover:text-white"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{locale === "bn" ? "ডেস্কটপ" : "Desktop"}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("phone")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer transition-colors",
                  viewport === "phone" ? "bg-white text-[#0B101B]" : "text-white/75 hover:text-white"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{locale === "bn" ? "মোবাইল" : "Mobile"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Interactive Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
            <input
              type="text"
              value={customShopName}
              onChange={(e) => setCustomShopName(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "আপনার শপের নাম লিখে টেস্ট করুন..."
                  : "Type your shop name to test inside preview..."
              }
              className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0B101B] placeholder:text-slate-400 focus:border-[#FF7A30] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/templates/${template.slug}`}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <span>{locale === "bn" ? "পূর্ণ পেজ" : "Full Details"}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={customizeHref}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A30] px-4 text-xs font-bold text-white hover:bg-[#E8590C] transition shadow-xs"
            >
              <span>{locale === "bn" ? "এটি কাস্টমাইজ করুন" : "Customize This Store"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Scrollable Interactive Storefront */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          <DeviceFrame
            mode={viewport === "phone" ? "phone" : "browser"}
            urlLabel={`${(customShopName.trim() || template.slug.split("-")[0]).toLowerCase().replace(/[^a-z0-9]/g, "") || "yourshop"}.com.bd`}
            className="mx-auto"
          >
            <TemplatePreview
              template={template}
              locale={locale}
              mode="interactive"
              viewport={viewport}
              config={
                customShopName.trim()
                  ? { shopName: customShopName.trim() }
                  : undefined
              }
            />
          </DeviceFrame>
        </div>
      </div>
    </div>
  );
}

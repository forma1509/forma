"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Monitor, Smartphone } from "lucide-react";
import type { Locale } from "@/i18n";
import type { PublicTemplate } from "@/lib/catalog";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { PriceTag } from "@/components/ui";
import { cn } from "@/lib/utils";

export const HERO_COLOR_OPTIONS = [
  { name: "Forma Orange", primary: "#121829", accent: "#E8590C" },
  { name: "Emerald", primary: "#064E3B", accent: "#0D9488" },
  { name: "Royal Plum", primary: "#3B0764", accent: "#DB2777" },
  { name: "Warm Amber", primary: "#1C1917", accent: "#D97706" },
];

export function HeroShowcase({
  templates,
  locale,
  shopTypeLabels,
  startingFromLabel,
  customizeLabel,
  customShopName,
  activeIndex,
  onSelectIndex,
  colorIndex,
  onSelectColor,
}: {
  templates: PublicTemplate[];
  locale: Locale;
  shopTypeLabels: Record<string, string>;
  startingFromLabel: string;
  customizeLabel: string;
  customShopName?: string;
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  colorIndex: number;
  onSelectColor: (idx: number) => void;
}) {
  const [frameMode, setFrameMode] = React.useState<"browser" | "phone">("browser");
  const featured = React.useMemo(() => templates.slice(0, 6), [templates]);
  const activeTemplate = featured[activeIndex] ?? templates[0];
  const activeColor = HERO_COLOR_OPTIONS[colorIndex] ?? HERO_COLOR_OPTIONS[0];

  if (!activeTemplate) return null;

  const trimmedShop = customShopName?.trim() || "";
  const urlSlug = trimmedShop
    ? trimmedShop.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) || "yourshop"
    : activeTemplate.slug.split("-")[0];

  const customizeParams = new URLSearchParams();
  if (trimmedShop) customizeParams.set("shopName", trimmedShop);
  customizeParams.set("accent", activeColor.accent);
  customizeParams.set("primary", activeColor.primary);
  const customizeHref = `/customize/${activeTemplate.slug}?${customizeParams.toString()}`;

  return (
    <div className="relative min-w-0 space-y-2.5 animate-forma-enter">
      {/* Compact Wrapping Category Switcher + Viewport + Swatches (zero ugly scrollbar) */}
      <div className="rounded-2xl bg-white border border-[#121829]/12 p-2 shadow-xs space-y-2 min-w-0">
        <div className="flex flex-wrap items-center gap-1">
          {featured.map((tpl, idx) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={cn(
                "min-h-[32px] rounded-lg px-2.5 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer",
                idx === activeIndex
                  ? "bg-[#121829] text-white shadow-2xs"
                  : "text-[#5A6175] hover:bg-[#F5F3F0] hover:text-[#121829]"
              )}
            >
              {shopTypeLabels[tpl.shop_type] ?? tpl.name_en}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#f0ede6]">
          <div className="flex items-center gap-1.5" role="group" aria-label="Theme color">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6175] mr-0.5">
              {locale === "bn" ? "রঙ" : "Palette"}
            </span>
            {HERO_COLOR_OPTIONS.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => onSelectColor(idx)}
                aria-label={c.name}
                className={cn(
                  "h-5 w-5 rounded-full border-2 transition-transform cursor-pointer",
                  idx === colorIndex
                    ? "scale-110 border-[#121829] ring-2 ring-[#E8590C]/30"
                    : "border-white hover:scale-105"
                )}
                style={{ backgroundColor: c.accent }}
              />
            ))}
          </div>

          <div className="inline-flex items-center rounded-lg bg-[#F5F3F0] p-0.5 border border-[#e5e2db]">
            <button
              type="button"
              onClick={() => setFrameMode("browser")}
              aria-label="Desktop preview"
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                frameMode === "browser" ? "bg-white text-[#121829] shadow-2xs" : "text-[#5A6175]"
              )}
            >
              <Monitor className="h-3 w-3" aria-hidden="true" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameMode("phone")}
              aria-label="Mobile preview"
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                frameMode === "phone" ? "bg-white text-[#121829] shadow-2xs" : "text-[#5A6175]"
              )}
            >
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Storefront Frame (zero overlapping badges!) */}
      <DeviceFrame
        mode={frameMode}
        urlLabel={`${urlSlug}.com.bd`}
        className="transition-all duration-300"
      >
        <div className="p-2 bg-[#faf9f6]">
          <TemplatePreview
            template={activeTemplate}
            locale={locale}
            mode="thumbnail"
            config={{
              shopName: trimmedShop || undefined,
              primaryColor: activeColor.primary,
              accentColor: activeColor.accent,
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 border-t border-[#e5e2db] min-w-0">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-[#121829] truncate">
              {trimmedShop || (locale === "bn" ? activeTemplate.name_bn : activeTemplate.name_en)}
            </p>
            <p className="text-[11px] text-[#5A6175] font-mono">
              {startingFromLabel}{" "}
              <PriceTag amount={activeTemplate.base_price} locale={locale} size="sm" />
            </p>
          </div>
          <Link
            href={customizeHref}
            className="min-h-[40px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#E8590C] px-3.5 text-xs font-bold text-white hover:bg-[#cf4e08] transition-all active:scale-[0.98]"
          >
            <span>{customizeLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </DeviceFrame>
    </div>
  );
}

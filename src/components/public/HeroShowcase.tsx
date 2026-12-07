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
  const featured = React.useMemo(() => templates.slice(0, 14), [templates]);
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
    <div className="relative min-w-0 animate-forma-enter">
      {/* Subtle Architectural Glow */}
      <div
        className="pointer-events-none absolute -inset-3 rounded-[28px] opacity-40 blur-2xl"
        style={{
          background: `radial-gradient(circle at 70% 25%, ${activeColor.accent}30 0%, #12182914 70%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative space-y-2.5">
        {/* Compact Sleek Studio Control Bar (Single Tight Header Above Frame) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0B101B] px-3 py-2 text-white shadow-lg border border-white/10">
          <div className="flex items-center gap-1 min-w-0">
            {featured.slice(0, 3).map((tpl, idx) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={cn(
                  "min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer",
                  idx === activeIndex
                    ? "bg-[#FF5A1F] text-white shadow-xs"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                )}
              >
                {(shopTypeLabels[tpl.shop_type] ?? tpl.name_en).split("&")[0].trim()}
              </button>
            ))}

            <select
              aria-label="More business categories"
              value={String(activeIndex)}
              onChange={(e) => onSelectIndex(Number(e.target.value) || 0)}
              className="min-h-[30px] rounded-lg bg-white/10 border border-white/15 px-2 text-[11px] font-bold text-white cursor-pointer focus:outline-none"
            >
              {featured.map((tpl, idx) => (
                <option key={tpl.id} value={idx} className="bg-[#0B101B] text-white">
                  {shopTypeLabels[tpl.shop_type] ?? tpl.name_en}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" role="group" aria-label="Theme color">
              {HERO_COLOR_OPTIONS.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => onSelectColor(idx)}
                  aria-label={c.name}
                  className={cn(
                    "h-4.5 w-4.5 rounded-full border transition-transform cursor-pointer",
                    idx === colorIndex
                      ? "scale-115 border-white ring-2 ring-[#FF7A45]"
                      : "border-white/40 hover:scale-105"
                  )}
                  style={{ backgroundColor: c.accent }}
                />
              ))}
            </div>

            <div className="inline-flex items-center rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setFrameMode("browser")}
                aria-label="Desktop preview"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                  frameMode === "browser" ? "bg-white text-[#0B101B]" : "text-white/75"
                )}
              >
                <Monitor className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setFrameMode("phone")}
                aria-label="Mobile preview"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                  frameMode === "phone" ? "bg-white text-[#0B101B]" : "text-white/75"
                )}
              >
                <Smartphone className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Storefront Preview Frame */}
        <DeviceFrame
          mode={frameMode}
          urlLabel={`${urlSlug}.com.bd`}
          className="shadow-[0_28px_64px_-18px_rgba(11,16,27,0.22)] border-slate-200"
        >
          <div className="p-2 bg-[#F8FAFC]">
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

          <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2 border-t border-[#e5e2db] min-w-0">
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
              className="min-h-[38px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#E8590C] px-3.5 text-xs font-bold text-white hover:bg-[#cf4e08] transition-all active:scale-[0.98]"
            >
              <span>{customizeLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </DeviceFrame>
      </div>
    </div>
  );
}

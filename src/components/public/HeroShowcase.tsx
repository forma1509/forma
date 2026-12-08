"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Monitor, Smartphone, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n";
import type { PublicTemplate } from "@/lib/catalog";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { PriceTag } from "@/components/ui";
import { cn } from "@/lib/utils";

export const HERO_COLOR_OPTIONS = [
  { name: "Ocean Slate", primary: "#0F172A", accent: "#0284C7" },
  { name: "Calm Teal", primary: "#064E3B", accent: "#0D9488" },
  { name: "Indigo Studio", primary: "#1E1B4B", accent: "#4F46E5" },
  { name: "Forma Coral", primary: "#121829", accent: "#EA580C" },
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
  const [pausedAuto, setPausedAuto] = React.useState(false);
  const featured = React.useMemo(() => templates.slice(0, 14), [templates]);
  const activeTemplate = featured[activeIndex] ?? templates[0];
  const activeColor = HERO_COLOR_OPTIONS[colorIndex] ?? HERO_COLOR_OPTIONS[0];

  // Gentle dynamic showcase rotation until user interacts or enters custom shop name
  React.useEffect(() => {
    if (pausedAuto || (customShopName && customShopName.trim().length > 0)) return;
    const count = Math.min(featured.length, 4);
    if (count <= 1) return;
    const timer = setInterval(() => {
      onSelectIndex((activeIndex + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [pausedAuto, customShopName, featured.length, activeIndex, onSelectIndex]);

  if (!activeTemplate) return null;

  const trimmedShop = customShopName?.trim() || "";
  const urlSlug = trimmedShop
    ? trimmedShop.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18) || "yourshop"
    : activeTemplate.slug.split("-")[0];

  const customizeParams = new URLSearchParams();
  if (trimmedShop) customizeParams.set("shopName", trimmedShop);
  customizeParams.set("accent", activeColor.accent);
  customizeParams.set("primary", activeColor.primary);
  const customizeHref = `/customize/${activeTemplate.slug}?${customizeParams.toString()}`;

  return (
    <div
      className="relative min-w-0 animate-forma-enter"
      onMouseEnter={() => setPausedAuto(true)}
      onMouseLeave={() => setPausedAuto(false)}
    >
      {/* Calm Translucent Halo */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-[34px] opacity-60 blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 65% 25%, ${activeColor.accent}28 0%, rgba(14,165,233,0.12) 45%, transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Unified Calm Frosted-Glass Studio Container */}
      <div className="relative rounded-3xl border border-slate-200/90 bg-white/80 backdrop-blur-xl p-2.5 sm:p-3 shadow-[0_28px_70px_-24px_rgba(15,23,42,0.16)] space-y-2.5">
        {/* Clean Light Glass Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-100/80 border border-slate-200/70 px-2.5 py-1.5">
          <div className="flex items-center gap-1 min-w-0">
            {featured.slice(0, 3).map((tpl, idx) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setPausedAuto(true);
                  onSelectIndex(idx);
                }}
                className={cn(
                  "min-h-[30px] rounded-xl px-2.5 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer",
                  idx === activeIndex
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:bg-white hover:text-[#0F172A]"
                )}
              >
                {(shopTypeLabels[tpl.shop_type] ?? tpl.name_en).split("&")[0].trim()}
              </button>
            ))}

            <select
              aria-label="More business categories"
              value={String(activeIndex)}
              onChange={(e) => {
                setPausedAuto(true);
                onSelectIndex(Number(e.target.value) || 0);
              }}
              className="min-h-[30px] rounded-xl bg-white border border-slate-200 px-2 text-[11px] font-bold text-[#0F172A] cursor-pointer focus:border-sky-500 focus:outline-none"
            >
              {featured.map((tpl, idx) => (
                <option key={tpl.id} value={idx}>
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
                  onClick={() => {
                    setPausedAuto(true);
                    onSelectColor(idx);
                  }}
                  aria-label={c.name}
                  title={c.name}
                  className={cn(
                    "h-4 w-4 rounded-full transition-transform cursor-pointer",
                    idx === colorIndex
                      ? "scale-115 ring-2 ring-offset-1 ring-slate-900"
                      : "opacity-80 hover:opacity-100 hover:scale-105"
                  )}
                  style={{ backgroundColor: c.accent }}
                />
              ))}
            </div>

            <div className="inline-flex items-center rounded-xl bg-white border border-slate-200/80 p-0.5">
              <button
                type="button"
                onClick={() => setFrameMode("browser")}
                aria-label="Desktop preview"
                className={cn(
                  "inline-flex items-center rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                  frameMode === "browser" ? "bg-[#0F172A] text-white" : "text-slate-500 hover:text-[#0F172A]"
                )}
              >
                <Monitor className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setFrameMode("phone")}
                aria-label="Mobile preview"
                className={cn(
                  "inline-flex items-center rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                  frameMode === "phone" ? "bg-[#0F172A] text-white" : "text-slate-500 hover:text-[#0F172A]"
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
          urlLabel={`${urlSlug}.com`}
          className="border-slate-200/80 shadow-xs"
        >
          <div key={`${activeTemplate.id}-${colorIndex}`} className="p-2 bg-slate-50/70 animate-forma-enter">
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

          <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 border-t border-slate-100 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-600" aria-hidden="true" />
                <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                  {trimmedShop || (locale === "bn" ? activeTemplate.name_bn : activeTemplate.name_en)}
                </p>
              </div>
              <p className="text-[11px] text-slate-500 font-mono pl-5">
                {startingFromLabel}{" "}
                <PriceTag amount={activeTemplate.base_price} locale={locale} size="sm" />
              </p>
            </div>
            <Link
              href={customizeHref}
              className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-all active:scale-[0.98]"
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

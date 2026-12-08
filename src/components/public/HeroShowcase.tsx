"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Monitor,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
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
  const [pausedAuto, setPausedAuto] = React.useState(false);
  const featured = React.useMemo(() => templates.slice(0, 14), [templates]);
  const activeTemplate = featured[activeIndex] ?? templates[0];
  const activeColor = HERO_COLOR_OPTIONS[colorIndex] ?? HERO_COLOR_OPTIONS[0];

  React.useEffect(() => {
    if (pausedAuto || (customShopName && customShopName.trim().length > 0)) return;
    const count = Math.min(featured.length, 5);
    if (count <= 1) return;
    const timer = setInterval(() => {
      onSelectIndex((activeIndex + 1) % count);
    }, 6000);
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
      className="relative mx-auto max-w-6xl min-w-0 animate-forma-enter"
      onMouseEnter={() => setPausedAuto(true)}
      onMouseLeave={() => setPausedAuto(false)}
    >
      {/* Wide Soft Ambient Stage Glow */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-55 blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 55% 35%, ${activeColor.accent}24 0%, rgba(14,165,233,0.12) 45%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Floating Ambient KPI Chips (Desktop XL+ Only, Zero Overlap) */}
      <div
        className="pointer-events-none hidden xl:flex items-center gap-2 rounded-2xl border border-white/80 bg-white/90 backdrop-blur-md px-3.5 py-2 shadow-lg absolute -top-4 right-8 z-20 animate-forma-float"
        aria-hidden="true"
      >
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        <span className="text-[11px] font-bold text-[#0F172A] font-mono">{urlSlug}.com ready</span>
      </div>

      <div
        className="pointer-events-none hidden xl:flex items-center gap-2 rounded-2xl border border-white/80 bg-white/90 backdrop-blur-md px-3.5 py-2 shadow-lg absolute -bottom-4 left-8 z-20"
        aria-hidden="true"
      >
        <ShieldCheck className="h-4 w-4 text-sky-600" />
        <span className="text-[11px] font-bold text-[#0F172A]">
          {locale === "bn" ? "bKash TrxID + CAPI সক্রিয়" : "bKash TrxID + Meta CAPI Ready"}
        </span>
      </div>

      {/* Main Architectural Stage Container */}
      <div className="relative rounded-[28px] border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-3 sm:p-5 shadow-[0_32px_80px_-28px_rgba(15,23,42,0.16)]">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* Left Studio Inspector Sidebar (Vertical Rail on Desktop, Compact Pills on Mobile) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {locale === "bn" ? "স্টুডিও প্রিভিউ" : "Interactive Studio"}
                </span>
                <div className="inline-flex items-center rounded-lg bg-white border border-slate-200/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => setFrameMode("browser")}
                    aria-label="Desktop preview"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                      frameMode === "browser" ? "bg-[#0F172A] text-white" : "text-slate-500"
                    )}
                  >
                    <Monitor className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Web</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrameMode("phone")}
                    aria-label="Mobile preview"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition-colors",
                      frameMode === "phone" ? "bg-[#0F172A] text-white" : "text-slate-500"
                    )}
                  >
                    <Smartphone className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">App</span>
                  </button>
                </div>
              </div>

              {/* Vertical Category List on Desktop / Wrap Strip on Mobile */}
              <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
                {featured.slice(0, 5).map((tpl, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setPausedAuto(true);
                        onSelectIndex(idx);
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all cursor-pointer shrink-0",
                        isActive
                          ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-slate-200/90"
                          : "text-slate-500 hover:text-[#0F172A] hover:bg-white/60"
                      )}
                    >
                      <span className="truncate">
                        {shopTypeLabels[tpl.shop_type] ?? tpl.name_en}
                      </span>
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0 transition-opacity",
                          isActive ? "opacity-100" : "opacity-0"
                        )}
                        style={{ backgroundColor: activeColor.accent }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}

                <select
                  aria-label="All 14 business categories"
                  value={String(activeIndex)}
                  onChange={(e) => {
                    setPausedAuto(true);
                    onSelectIndex(Number(e.target.value) || 0);
                  }}
                  className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer focus:border-sky-500 focus:outline-none shrink-0"
                >
                  {featured.map((tpl, idx) => (
                    <option key={tpl.id} value={idx}>
                      {shopTypeLabels[tpl.shop_type] ?? tpl.name_en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bottom Controls inside Sidebar */}
            <div className="space-y-3 pt-3 border-t border-slate-200/70">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === "bn" ? "থিম মুড" : "Mood"}</span>
                </span>
                <div className="flex items-center gap-1.5" role="group" aria-label="Theme color">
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
                        "h-4.5 w-4.5 rounded-full transition-transform cursor-pointer",
                        idx === colorIndex
                          ? "scale-115 ring-2 ring-offset-2 ring-[#0F172A]"
                          : "opacity-75 hover:opacity-100 hover:scale-105"
                      )}
                      style={{ backgroundColor: c.accent }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#0F172A] truncate">
                    {trimmedShop || (locale === "bn" ? activeTemplate.name_bn : activeTemplate.name_en)}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {startingFromLabel}{" "}
                    <PriceTag amount={activeTemplate.base_price} locale={locale} size="sm" />
                  </p>
                </div>
                <Link
                  href={customizeHref}
                  className="min-h-[36px] shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                >
                  <span>{customizeLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Expansive Live Storefront Frame */}
          <div className="lg:col-span-8 min-w-0 flex flex-col justify-center">
            <DeviceFrame
              mode={frameMode}
              urlLabel={`${urlSlug}.com`}
              className="border-slate-200/80 shadow-md"
            >
              <div
                key={`${activeTemplate.id}-${colorIndex}`}
                className="p-2 sm:p-2.5 bg-slate-50/70 animate-forma-enter"
              >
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

              <div className="hidden sm:flex items-center justify-between gap-3 bg-white px-4 py-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Globe className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  <span>https://{urlSlug}.com</span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                  <Sparkles className="h-3 w-3 text-teal-600" aria-hidden="true" />
                  <span>{locale === "bn" ? "ক্লিক করে সরাসরি সাজান" : "Fully customizable in 5 steps"}</span>
                </span>
              </div>
            </DeviceFrame>
          </div>
        </div>
      </div>
    </div>
  );
}

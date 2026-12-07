"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n";
import type { PublicTemplate } from "@/lib/catalog";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { PriceTag } from "@/components/ui";
import { cn } from "@/lib/utils";

const HERO_COLOR_OPTIONS = [
  { name: "Forma Orange", primary: "#121829", accent: "#E8590C" },
  { name: "Emerald", primary: "#064E3B", accent: "#0D9488" },
  { name: "Royal Plum", primary: "#3B0764", accent: "#DB2777" },
  { name: "Warm Amber", primary: "#78350F", accent: "#D97706" },
];

export function HeroShowcase({
  templates,
  locale,
  shopTypeLabels,
  startingFromLabel,
  customizeLabel,
}: {
  templates: PublicTemplate[];
  locale: Locale;
  shopTypeLabels: Record<string, string>;
  startingFromLabel: string;
  customizeLabel: string;
}) {
  const featured = React.useMemo(() => templates.slice(0, 4), [templates]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [colorIndex, setColorIndex] = React.useState(0);

  const activeTemplate = featured[activeIndex] ?? templates[0];
  const activeColor = HERO_COLOR_OPTIONS[colorIndex] ?? HERO_COLOR_OPTIONS[0];

  if (!activeTemplate) return null;

  return (
    <div className="relative min-w-0 space-y-3 animate-forma-enter">
      {/* Live interactive theme & shop switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/90 backdrop-blur border border-[#e5e2db] p-2 shadow-sm min-w-0">
        <div className="flex items-center gap-1 overflow-x-auto min-w-0 w-full sm:w-auto max-w-full pb-0.5 sm:pb-0">
          {featured.map((tpl, idx) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "min-h-[36px] rounded-xl px-2.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer",
                idx === activeIndex
                  ? "bg-[#121829] text-white"
                  : "text-[#5A6175] hover:bg-[#F5F3F0] hover:text-[#121829]"
              )}
            >
              {shopTypeLabels[tpl.shop_type] ?? tpl.name_en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Theme color">
          {HERO_COLOR_OPTIONS.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColorIndex(idx)}
              aria-label={c.name}
              className={cn(
                "h-6 w-6 rounded-full border-2 transition-transform cursor-pointer",
                idx === colorIndex
                  ? "scale-110 border-[#121829] ring-2 ring-[#E8590C]/30"
                  : "border-white hover:scale-105"
              )}
              style={{ backgroundColor: c.accent }}
            />
          ))}
        </div>
      </div>

      {/* Realistic Browser Frame wrapping Live Template Preview */}
      <div className="relative">
        <DeviceFrame
          mode="browser"
          urlLabel={`${activeTemplate.slug.split("-")[0]}.com.bd`}
          className="transition-all duration-300"
        >
          <div className="p-2.5 bg-[#faf9f6]">
            <TemplatePreview
              template={activeTemplate}
              locale={locale}
              mode="thumbnail"
              config={{
                primaryColor: activeColor.primary,
                accentColor: activeColor.accent,
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 bg-white px-4 py-3 border-t border-[#e5e2db] min-w-0">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#121829] truncate">
                {locale === "bn" ? activeTemplate.name_bn : activeTemplate.name_en}
              </p>
              <p className="text-xs text-[#5A6175]">
                {startingFromLabel}{" "}
                <PriceTag amount={activeTemplate.base_price} locale={locale} size="sm" />
              </p>
            </div>
            <Link
              href={`/customize/${activeTemplate.slug}`}
              className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#E8590C] px-4 text-xs font-bold text-white hover:bg-[#cf4e08] transition-all active:scale-[0.98]"
            >
              <span>{customizeLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </DeviceFrame>

        {/* Subtle floating status pill on larger screens */}
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-[#121829] text-white px-3.5 py-1.5 text-xs font-bold shadow-lg border border-white/10 absolute -bottom-3 -left-3 animate-forma-float">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <Sparkles className="h-3.5 w-3.5 text-[#FF7A33]" aria-hidden="true" />
          <span>{locale === "bn" ? "রঙ ও স্টাইল ক্লিক করে দেখুন" : "Click to test live styles"}</span>
        </div>
      </div>
    </div>
  );
}

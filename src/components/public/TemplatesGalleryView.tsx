"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, Layers, Search, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, EmptyState, PriceTag } from "@/components/ui";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { EXTRA_FLEXIBLE_NICHES } from "@/templates/demoCatalog";
import { TemplateQuickPreviewModal } from "./TemplateQuickPreviewModal";
import type { PublicTemplate } from "@/lib/catalog";
import { cn } from "@/lib/utils";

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
  const [selectedType, setSelectedType] = React.useState<string>("all");
  const [selectedTag, setSelectedTag] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [previewTemplate, setPreviewTemplate] = React.useState<PublicTemplate | null>(null);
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
      // Ignore storage errors
    }
  }, [initialDomain]);

  const shopTypes = React.useMemo(
    () => Array.from(new Set(templates.map((t) => t.shop_type))),
    [templates]
  );

  const styleTags = React.useMemo(
    () => Array.from(new Set(templates.flatMap((t) => t.style_tags ?? []))),
    [templates]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      if (selectedType !== "all" && t.shop_type !== selectedType) return false;
      if (selectedTag !== "all" && !(t.style_tags ?? []).includes(selectedTag)) return false;
      if (!q) return true;
      const haystack = [
        t.name_bn,
        t.name_en,
        t.description_bn,
        t.description_en,
        t.shop_type,
        dict.templates.shopTypes[t.shop_type] ?? "",
        ...(t.style_tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [templates, selectedType, selectedTag, query, dict.templates.shopTypes]);

  const reset = () => {
    setSelectedType("all");
    setSelectedTag("all");
    setQuery("");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {previewTemplate ? (
        <TemplateQuickPreviewModal
          template={previewTemplate}
          locale={locale}
          onClose={() => setPreviewTemplate(null)}
        />
      ) : null}
      <div className="space-y-2 max-w-2xl">
        <Badge variant="navy">{dict.templates.badge}</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
          {dict.templates.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">{dict.templates.subtitle}</p>
      </div>

      {preferredDomain ? (
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/80 via-white to-sky-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#0F172A]">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              {locale === "bn" ? "নির্বাচিত ডোমেইন:" : "Selected Domain:"}{" "}
              <span className="font-mono text-sky-700">{preferredDomain}</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Globe className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            {locale === "bn"
              ? "যেকোনো টেমপ্লেটে Customize ক্লিক করে এগিয়ে যান"
              : "Click Customize on any template below to attach it to your order"}
          </span>
        </div>
      ) : null}

      {/* Filters & Search */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6175]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.templates.searchPlaceholder}
            aria-label={dict.templates.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-[#d6d3cb] bg-white pl-10 pr-4 text-base text-[#121829] placeholder:text-[#5A6175]/70 focus-visible:outline-2 focus-visible:outline-[#E8590C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "min-h-[44px] rounded-xl px-4 text-sm font-semibold whitespace-nowrap border cursor-pointer transition-colors",
              selectedType === "all"
                ? "bg-[#121829] text-white border-[#121829]"
                : "bg-white text-[#121829] border-[#d6d3cb]"
            )}
          >
            {dict.templates.allTypes}
          </button>
          {shopTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={cn(
                "min-h-[44px] rounded-xl px-4 text-sm font-semibold whitespace-nowrap border cursor-pointer transition-colors",
                selectedType === type
                  ? "bg-[#121829] text-white border-[#121829]"
                  : "bg-white text-[#121829] border-[#d6d3cb]"
              )}
            >
              {dict.templates.shopTypes[type] ?? type}
            </button>
          ))}
        </div>

        {styleTags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={cn(
                "min-h-[36px] rounded-full px-3 text-xs font-semibold border cursor-pointer",
                selectedTag === "all"
                  ? "bg-[#E8590C] text-white border-[#E8590C]"
                  : "bg-white text-[#5A6175] border-[#d6d3cb]"
              )}
            >
              #all
            </button>
            {styleTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag === selectedTag ? "all" : tag)}
                className={cn(
                  "min-h-[36px] rounded-full px-3 text-xs font-semibold border cursor-pointer",
                  selectedTag === tag
                    ? "bg-[#E8590C] text-white border-[#E8590C]"
                    : "bg-white text-[#5A6175] border-[#d6d3cb]"
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title={dict.templates.emptyTitle}
          description={dict.templates.emptyBody}
          action={
            <Button variant="primary" onClick={reset}>
              {dict.templates.resetFilters}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <Card interactive key={template.id} padded={false} className="overflow-hidden flex flex-col !border-slate-200/90 !bg-white !shadow-xs hover:!shadow-md transition-shadow">
              <button
                type="button"
                onClick={() => setPreviewTemplate(template)}
                className="block w-full text-left p-3 bg-slate-100/80 border-b border-slate-200/80 group cursor-pointer"
                aria-label={`Live preview ${locale === "bn" ? template.name_bn : template.name_en}`}
              >
                <DeviceFrame
                  mode="browser"
                  urlLabel={`${template.slug.split("-")[0]}.com.bd`}
                  className="shadow-sm group-hover:shadow-md transition-shadow"
                >
                  <div className="p-2 bg-[#F8FAFC]">
                    <TemplatePreview template={template} locale={locale} mode="thumbnail" />
                  </div>
                </DeviceFrame>
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-500">
                      {dict.templates.shopTypes[template.shop_type] ?? template.shop_type}
                    </span>
                    <div className="flex gap-1.5">
                      {template.is_featured ? (
                        <Badge variant="orange">{dict.templates.popularBadge}</Badge>
                      ) : null}
                      {template.is_new ? (
                        <Badge variant="navy">{dict.templates.newBadge}</Badge>
                      ) : null}
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#0B101B]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {locale === "bn" ? template.description_bn : template.description_en}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <PriceTag
                      amount={template.base_price}
                      locale={locale}
                      prefix={dict.common.startingFrom}
                      size="md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(template)}
                      className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0B101B] hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      {dict.templates.previewCta}
                    </button>
                    <Link
                      href={
                        initialShop
                          ? `/customize/${template.slug}?shopName=${encodeURIComponent(initialShop)}`
                          : `/customize/${template.slug}`
                      }
                      className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#0F172A] px-3 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                    >
                      <span>{dict.templates.customizeCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Extra Flexible Categories & Custom Business */}
      <div className="rounded-2xl bg-[#121829] forma-dark-grid text-white p-5 sm:p-6 space-y-3 border border-white/10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF7A33]">
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "আরও ব্যবসা ও কাস্টম ক্যাটাগরি"
              : "More Categories & Custom Businesses"}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
          {locale === "bn"
            ? "যেকোনো ব্যবসার জন্য যেকোনো টেমপ্লেট বেছে নিয়ে নিজের নাম, ছবি ও ক্যাটাগরি বসিয়ে নিতে পারবেন:"
            : "Every template adapts to your exact products, shop name, and colors — pick any category below to start immediately:"}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {EXTRA_FLEXIBLE_NICHES.map((niche) => {
            const params = new URLSearchParams({
              shopName: locale === "bn" ? niche.sampleShopBn : niche.sampleShopEn,
              primary: niche.primary,
              accent: niche.accent,
            });
            return (
              <Link
                key={niche.id}
                href={`/customize/${niche.baseTemplateSlug}?${params.toString()}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-xs font-bold text-white transition-colors"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: niche.accent }}
                  aria-hidden="true"
                />
                <span>{locale === "bn" ? niche.labelBn : niche.labelEn}</span>
                <ArrowRight className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

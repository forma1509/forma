"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, EmptyState, PriceTag } from "@/components/ui";
import { DeviceFrame } from "@/templates/DeviceFrame";
import { TemplatePreview } from "@/templates/TemplatePreview";
import type { PublicTemplate } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function TemplatesGalleryView({ templates }: { templates: PublicTemplate[] }) {
  const { locale, dict } = useLanguage();
  const [selectedType, setSelectedType] = React.useState<string>("all");
  const [selectedTag, setSelectedTag] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");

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
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <Badge variant="orange">{dict.templates.badge}</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121829]">
          {dict.templates.title}
        </h1>
        <p className="text-sm sm:text-base text-[#5A6175]">{dict.templates.subtitle}</p>
      </div>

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

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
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
            <Card interactive key={template.id} padded={false} className="overflow-hidden flex flex-col">
              <Link
                href={`/templates/${template.slug}`}
                className="block p-3 bg-[#faf9f6] border-b border-[#e5e2db] group"
              >
                <DeviceFrame
                  mode="browser"
                  urlLabel={`${template.slug.split("-")[0]}.com.bd`}
                  className="shadow-sm group-hover:shadow-md transition-shadow"
                >
                  <div className="p-2 bg-[#faf9f6]">
                    <TemplatePreview template={template} locale={locale} mode="thumbnail" />
                  </div>
                </DeviceFrame>
              </Link>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#5A6175]">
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
                  <h2 className="text-lg font-extrabold text-[#121829]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </h2>
                  <p className="text-sm text-[#5A6175]">
                    {locale === "bn" ? template.description_bn : template.description_en}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#e5e2db]">
                  <div className="flex items-center justify-between">
                    <PriceTag
                      amount={template.base_price}
                      locale={locale}
                      prefix={dict.common.startingFrom}
                      size="md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/templates/${template.slug}`}
                      className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#d6d3cb] bg-white px-3 text-xs font-bold text-[#121829] hover:bg-[#F5F3F0]"
                    >
                      {dict.templates.previewCta}
                    </Link>
                    <Link
                      href={`/customize/${template.slug}`}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#E8590C] px-3 text-xs font-bold text-white hover:bg-[#cf4e08]"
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
    </section>
  );
}

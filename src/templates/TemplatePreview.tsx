"use client";

import * as React from "react";
import type { Locale } from "@/i18n";
import type { PublicTemplate, TemplateConfig } from "@/lib/catalog";
import { getShopDemoData } from "./demoCatalog";
import { cn } from "@/lib/utils";
import { layoutForShopType, type SFData, type SFPage } from "./storefront/types";
import { ScaledViewport, Storefront } from "./storefront/Storefront";

export interface TemplatePreviewProps {
  template: PublicTemplate;
  locale: Locale;
  config?: Partial<TemplateConfig>;
  sampleProducts?: Array<{ name: string; price: number; imageUrl?: string }>;
  mode?: "thumbnail" | "interactive";
  viewport?: "desktop" | "phone";
  shopTypeOverride?: string;
  /** thumbnail only: visible window ratio (width / height). */
  thumbAspect?: number;
  /** thumbnail only: pan down the page on hover. */
  scrollOnHover?: boolean;
}

export function buildStorefrontData(
  template: PublicTemplate,
  locale: Locale,
  opts: {
    config?: Partial<TemplateConfig>;
    sampleProducts?: TemplatePreviewProps["sampleProducts"];
    isPhone?: boolean;
    shopTypeOverride?: string;
  } = {}
): SFData {
  const shopType = opts.shopTypeOverride || template.shop_type;
  const demo = getShopDemoData(shopType);
  const config = opts.config;
  const merged = { ...template.default_config, ...config };
  const bn = locale === "bn";

  const categories =
    merged.categories && merged.categories.filter(Boolean).length > 0
      ? merged.categories.filter(Boolean)
      : bn
        ? demo.categoriesBn
        : demo.categoriesEn;

  const demoProducts = demo.products.map((p) => ({
    id: p.id,
    name: bn ? p.nameBn : p.nameEn,
    category: bn ? p.categoryBn : p.categoryEn,
    price: p.price,
    oldPrice: p.oldPrice,
    rating: p.rating,
    tag: bn ? p.tagBn : p.tagEn,
    img: p.imageUrl,
    tint: p.tint,
  }));

  const products =
    opts.sampleProducts && opts.sampleProducts.length > 0
      ? opts.sampleProducts.map((sp, i) => {
          const fb = demoProducts[i % demoProducts.length];
          return {
            ...fb,
            id: `custom-${i}`,
            name: sp.name || fb.name,
            price: sp.price || fb.price,
            oldPrice: undefined,
            img: sp.imageUrl || fb.img,
            category: categories[i % categories.length] ?? fb.category,
          };
        })
      : demoProducts;

  // Always have at least 4 products so layouts fill nicely.
  while (products.length < 4) products.push({ ...products[products.length % Math.max(1, products.length)], id: `fill-${products.length}` });

  const sections =
    merged.homeSections && merged.homeSections.length > 0 ? merged.homeSections : ["featured", "categories", "offers"];

  return {
    layout: layoutForShopType(shopType),
    locale,
    isPhone: !!opts.isPhone,
    shopName: merged.shopName?.trim() || (bn ? demo.shopNameBn : demo.shopNameEn),
    tagline: merged.tagline?.trim() || (bn ? demo.taglineBn : demo.taglineEn),
    heroTitle: config?.heroTitle?.trim() || (bn ? demo.heroTitleBn : demo.heroTitleEn),
    heroSubtitle:
      config?.heroSubtitle?.trim() ||
      (bn ? template.default_config.heroSubtitle || demo.taglineBn : demo.taglineEn),
    heroImg: config?.heroImageUrl || demo.heroImageUrl,
    logoUrl: merged.logoUrl || undefined,
    primary: merged.primaryColor || "#121829",
    accent: merged.accentColor || "#F97316",
    categories,
    products,
    sections,
    aboutText: merged.aboutText?.trim() || "",
  };
}

export function TemplatePreview({
  template,
  locale,
  config,
  sampleProducts,
  mode = "thumbnail",
  viewport = "desktop",
  shopTypeOverride,
  thumbAspect = 16 / 10,
  scrollOnHover = true,
}: TemplatePreviewProps) {
  const isPhone = viewport === "phone";
  const data = React.useMemo(
    () => buildStorefrontData(template, locale, { config, sampleProducts, isPhone, shopTypeOverride }),
    [template, locale, config, sampleProducts, isPhone, shopTypeOverride]
  );

  const [page, setPage] = React.useState<SFPage>("home");
  const [productId, setProductId] = React.useState<string | undefined>(undefined);
  const [cart, setCart] = React.useState<Record<string, number>>({ [data.products[0]?.id ?? "p1"]: 1 });
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const go = React.useCallback((p: SFPage, id?: string) => {
    setPage(p);
    if (id) setProductId(id);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const addToCart = React.useCallback((id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 })), []);

  if (mode === "thumbnail") {
    return (
      <div className="pointer-events-none">
        <ScaledViewport baseWidth={1280} aspect={thumbAspect} scrollOnHover={scrollOnHover}>
          <Storefront data={{ ...data, isPhone: false }} page="home" cart={cart} go={() => {}} addToCart={() => {}} />
        </ScaledViewport>
      </div>
    );
  }

  const tabs: Array<{ key: SFPage; bn: string; en: string }> = [
    { key: "home", bn: "হোম", en: "Home" },
    { key: "shop", bn: "সব পণ্য", en: "Shop" },
    { key: "product", bn: "প্রোডাক্ট", en: "Product" },
    { key: "cart", bn: "চেকআউট", en: "Checkout" },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-white/95 overflow-x-auto">
        {tabs.map((tb) => (
          <button
            key={tb.key}
            type="button"
            onClick={() => go(tb.key)}
            className={cn(
              "h-8 rounded-full px-3.5 text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors",
              page === tb.key ? "bg-[#121829] text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            {locale === "bn" ? tb.bn : tb.en}
          </button>
        ))}
        <span className="ml-auto hidden sm:inline text-[11px] text-slate-400 pl-3 whitespace-nowrap">
          {locale === "bn" ? "ক্লিক করে ঘুরে দেখুন" : "Click around — it works"}
        </span>
      </div>
      <div ref={scrollRef} className={cn("overflow-y-auto overscroll-contain bg-white", isPhone ? "max-h-[min(720px,78vh)]" : "max-h-[min(760px,78vh)]")}>
        <div className={isPhone ? "mx-auto max-w-[390px]" : ""}>
          <ScaledViewport baseWidth={isPhone ? 390 : 1280}>
            <Storefront data={data} page={page} productId={productId} cart={cart} go={go} addToCart={addToCart} />
          </ScaledViewport>
        </div>
      </div>
    </div>
  );
}

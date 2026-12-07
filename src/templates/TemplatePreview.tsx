"use client";

import * as React from "react";
import { Search, ShoppingCart, ArrowLeft, Plus, Minus, Truck, Star, HelpCircle, Info } from "lucide-react";
import type { Locale } from "@/i18n";
import { formatPrice, formatNumber } from "@/i18n/format";
import type { PublicTemplate, TemplateConfig } from "@/lib/catalog";
import { getShopDemoData, type DemoProduct } from "./demoCatalog";
import { ProductIllustration } from "./illustrations";
import { cn } from "@/lib/utils";

type PreviewTab = "home" | "shop" | "product" | "cart";

export interface TemplatePreviewProps {
  template: PublicTemplate;
  locale: Locale;
  config?: Partial<TemplateConfig>;
  sampleProducts?: Array<{ name: string; price: number; imageUrl?: string }>;
  mode?: "thumbnail" | "interactive";
  viewport?: "desktop" | "phone";
}

export function TemplatePreview({
  template,
  locale,
  config,
  sampleProducts,
  mode = "thumbnail",
  viewport = "desktop",
}: TemplatePreviewProps) {
  const demo = getShopDemoData(template.shop_type);
  const merged = { ...template.default_config, ...config };
  const primary = merged.primaryColor || "#121829";
  const accent = merged.accentColor || "#E8590C";
  const shopName = merged.shopName?.trim() || (locale === "bn" ? demo.shopNameBn : demo.shopNameEn);
  const tagline = merged.tagline?.trim() || (locale === "bn" ? demo.taglineBn : demo.taglineEn);
  const heroTitle = merged.heroTitle?.trim() || template.default_config.heroTitle;
  const heroSubtitle = merged.heroSubtitle?.trim() || template.default_config.heroSubtitle;
  const categories =
    merged.categories && merged.categories.length > 0
      ? merged.categories
      : locale === "bn"
        ? demo.categoriesBn
        : demo.categoriesEn;

  const products: Array<
    DemoProduct & { customImage?: string; displayName: string; displayCategory: string }
  > =
    sampleProducts && sampleProducts.length > 0
      ? sampleProducts.map((sp, i) => {
          const fallback = demo.products[i % demo.products.length];
          return {
            ...fallback,
            id: `custom-${i}`,
            price: sp.price,
            customImage: sp.imageUrl,
            displayName: sp.name,
            displayCategory:
              categories[i % categories.length] ??
              (locale === "bn" ? fallback.categoryBn : fallback.categoryEn),
          };
        })
      : demo.products.map((p) => ({
          ...p,
          displayName: locale === "bn" ? p.nameBn : p.nameEn,
          displayCategory: locale === "bn" ? p.categoryBn : p.categoryEn,
        }));

  const [tab, setTab] = React.useState<PreviewTab>("home");
  const [activeProductId, setActiveProductId] = React.useState(products[0]?.id ?? "p1");
  const [cart, setCart] = React.useState<Record<string, number>>({
    [products[0]?.id ?? "p1"]: 1,
  });
  const [zone, setZone] = React.useState<"dhaka" | "outside">("dhaka");

  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0];
  const cartCount = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const cartSubtotal = products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
  const deliveryFee = zone === "dhaka" ? 70 : 130;

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  if (mode === "thumbnail") {
    return (
      <div className="rounded-xl overflow-hidden border border-[#e5e2db] bg-white select-none">
        <div
          className="px-3.5 py-2.5 flex items-center justify-between text-white"
          style={{ backgroundColor: primary }}
        >
          <span className="text-xs font-extrabold truncate">{shopName}</span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            {locale === "bn" ? "শপ" : "Shop"}
          </span>
        </div>
        <div className="p-3 space-y-2.5 bg-[#faf9f6]">
          <div className="rounded-lg p-2.5 text-white" style={{ backgroundColor: primary }}>
            <p className="text-[11px] font-bold leading-snug line-clamp-1">{heroTitle}</p>
            <p className="text-[10px] text-white/75 line-clamp-1 mt-0.5">{tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {products.slice(0, 2).map((p) => (
              <div key={p.id} className="rounded-lg bg-white p-1.5 border border-[#ece9e2]">
                <ProductIllustration shape={p.shape} tint={p.tint} accent={accent} />
                <p className="mt-1.5 text-[10px] font-semibold text-[#121829] line-clamp-1">
                  {p.displayName}
                </p>
                <p className="text-[10px] font-extrabold" style={{ color: accent }}>
                  {formatPrice(p.price, locale)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const isPhone = viewport === "phone";
  const orderedSections =
    merged.homeSections && merged.homeSections.length > 0
      ? merged.homeSections.filter((s) => s !== "hero")
      : ["featured", "categories", "offers"];

  const fontStyleClass =
    merged.fontPair === "tech-clean"
      ? "tracking-tight"
      : merged.fontPair === "warm-bangla"
        ? "leading-relaxed"
        : "";

  const heroBackground =
    merged.heroPreset === "gradient-warm"
      ? `linear-gradient(135deg, ${primary} 0%, ${accent} 100%)`
      : primary;

  const renderSection = (sectionKey: string) => {
    switch (sectionKey) {
      case "categories":
        return (
          <div key="categories" className="space-y-2">
            <p className="text-xs font-bold text-[#121829]">
              {locale === "bn" ? "ক্যাটাগরি" : "Categories"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTab("shop")}
                  className="rounded-full border border-[#d6d3cb] bg-white px-3 py-1 text-xs font-semibold text-[#121829] cursor-pointer hover:border-[#E8590C]"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        );

      case "featured":
        return (
          <div key="featured" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#121829]">
                {locale === "bn" ? "জনপ্রিয় পণ্য" : "Featured products"}
              </p>
              <button
                type="button"
                onClick={() => setTab("shop")}
                className="text-xs font-semibold cursor-pointer"
                style={{ color: accent }}
              >
                {locale === "bn" ? "সব দেখুন →" : "View all →"}
              </button>
            </div>
            <div className={cn("grid gap-3", isPhone ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>
              {products.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-white p-2.5 border border-[#e5e2db] flex flex-col justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProductId(p.id);
                      setTab("product");
                    }}
                    className="text-left cursor-pointer space-y-2"
                  >
                    {p.customImage ? (
                      <img
                        src={p.customImage}
                        alt={p.displayName}
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    ) : (
                      <ProductIllustration shape={p.shape} tint={p.tint} accent={accent} />
                    )}
                    <p className="text-xs font-bold text-[#121829] line-clamp-2">{p.displayName}</p>
                  </button>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold" style={{ color: accent }}>
                      {formatPrice(p.price, locale)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(p.id)}
                      className="rounded-lg px-2 py-1 text-[11px] font-bold text-white cursor-pointer"
                      style={{ backgroundColor: primary }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "offers":
        return (
          <div
            key="offers"
            className="rounded-xl border border-dashed border-[#d6d3cb] bg-white p-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-xs text-[#121829]">
              <Truck className="h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা"
                  : "Cash on Delivery across Bangladesh"}
              </span>
            </div>
          </div>
        );

      case "reviews":
        return (
          <div key="reviews" className="rounded-xl bg-white border border-[#e5e2db] p-3 space-y-1.5">
            <div className="flex items-center gap-1 text-xs font-bold text-[#121829]">
              <Star className="h-3.5 w-3.5" style={{ color: accent }} aria-hidden="true" />
              <span>{locale === "bn" ? "ক্রেতাদের রিভিউ সেকশন" : "Customer reviews section"}</span>
            </div>
            <p className="text-[11px] text-[#5A6175]">
              {locale === "bn"
                ? "আপনার ক্রেতাদের আসল রিভিউ এখানে যুক্ত করা যাবে।"
                : "Your verified buyer reviews will appear here."}
            </p>
          </div>
        );

      case "about":
        return (
          <div key="about" className="rounded-xl bg-white border border-[#e5e2db] p-3 space-y-1">
            <div className="flex items-center gap-1 text-xs font-bold text-[#121829]">
              <Info className="h-3.5 w-3.5" style={{ color: accent }} aria-hidden="true" />
              <span>{locale === "bn" ? `${shopName} সম্পর্কে` : `About ${shopName}`}</span>
            </div>
            <p className="text-[11px] text-[#5A6175] line-clamp-3">
              {merged.aboutText?.trim() || tagline}
            </p>
          </div>
        );

      case "faq":
        return (
          <div key="faq" className="rounded-xl bg-white border border-[#e5e2db] p-3 space-y-1">
            <div className="flex items-center gap-1 text-xs font-bold text-[#121829]">
              <HelpCircle className="h-3.5 w-3.5" style={{ color: accent }} aria-hidden="true" />
              <span>{locale === "bn" ? "সাধারণ প্রশ্ন ও রিটার্ন নীতি" : "FAQ & Return policy"}</span>
            </div>
            <p className="text-[11px] text-[#5A6175] line-clamp-2">
              {merged.policyText?.trim() ||
                (locale === "bn"
                  ? "ডেলিভারি, পেমেন্ট ও রিটার্ন সম্পর্কিত প্রশ্নোত্তর।"
                  : "Answers on delivery, payments, and returns.")}
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={cn(
        "mx-auto rounded-2xl border border-[#d6d3cb] bg-[#faf9f6] shadow-lg overflow-hidden transition-all",
        isPhone ? "w-full max-w-[360px]" : "w-full",
        fontStyleClass
      )}
    >
      {/* Mini storefront top bar */}
      <div
        className="px-4 py-3 text-white flex items-center justify-between gap-2"
        style={{ backgroundColor: primary }}
      >
        <button
          type="button"
          onClick={() => setTab("home")}
          className="flex items-center gap-2 text-left cursor-pointer min-w-0"
        >
          {merged.logoUrl ? (
            <img
              src={merged.logoUrl}
              alt={shopName}
              className="h-7 w-7 rounded object-contain bg-white p-0.5 shrink-0"
            />
          ) : (
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-extrabold text-white shrink-0"
              style={{ backgroundColor: accent }}
            >
              {shopName.slice(0, 1)}
            </span>
          )}
          <span className="text-sm font-extrabold truncate">{shopName}</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab("shop")}
            className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            {locale === "bn" ? "সব পণ্য" : "Shop"}
          </button>
          <button
            type="button"
            onClick={() => setTab("cart")}
            className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-white cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatNumber(cartCount, locale)}</span>
          </button>
        </div>
      </div>

      {/* Preview page switcher */}
      <div className="flex items-center gap-1 border-b border-[#e5e2db] bg-white px-3 py-2 overflow-x-auto">
        {(["home", "shop", "product", "cart"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors",
              tab === key ? "bg-[#121829] text-white" : "text-[#5A6175] hover:bg-[#F5F3F0]"
            )}
          >
            {key === "home" && (locale === "bn" ? "হোম" : "Home")}
            {key === "shop" && (locale === "bn" ? "সব পণ্য" : "All products")}
            {key === "product" && (locale === "bn" ? "প্রোডাক্ট" : "Product")}
            {key === "cart" && (locale === "bn" ? "কার্ট ও চেকআউট" : "Cart & checkout")}
          </button>
        ))}
      </div>

      {/* Preview Body */}
      <div className="p-4 space-y-4 max-h-[540px] overflow-y-auto">
        {tab === "home" ? (
          <>
            <div
              className="rounded-xl p-5 text-white space-y-2.5 overflow-hidden relative"
              style={{ background: heroBackground }}
            >
              {merged.heroImageUrl ? (
                <img
                  src={merged.heroImageUrl}
                  alt={heroTitle}
                  className="mb-3 h-28 w-full rounded-lg object-cover"
                />
              ) : null}
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {tagline}
              </span>
              <h4 className={cn("font-extrabold leading-snug", isPhone ? "text-lg" : "text-2xl")}>
                {heroTitle}
              </h4>
              <p className="text-xs text-white/85 leading-relaxed">{heroSubtitle}</p>
              <button
                type="button"
                onClick={() => setTab("shop")}
                className="mt-1 min-h-[40px] inline-flex items-center rounded-xl px-4 text-xs font-bold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                {locale === "bn" ? "এখনই অর্ডার করুন" : "Shop collection"}
              </button>
            </div>

            {orderedSections.map((sectionKey) => renderSection(sectionKey))}

            {merged.includedPages && merged.includedPages.length > 0 ? (
              <div className="pt-2 border-t border-[#e5e2db] flex flex-wrap gap-2 text-[10px] text-[#5A6175]">
                {merged.includedPages.slice(0, 6).map((pg) => (
                  <span key={pg} className="uppercase font-semibold">
                    {pg}
                  </span>
                ))}
              </div>
            ) : null}
          </>
        ) : null}

        {tab === "shop" ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-3 py-2 text-xs text-[#5A6175]">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "পণ্য খুঁজুন..." : "Search products..."}</span>
            </div>
            <div className={cn("grid gap-3", isPhone ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-white p-2.5 border border-[#e5e2db] flex flex-col justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProductId(p.id);
                      setTab("product");
                    }}
                    className="text-left cursor-pointer space-y-2"
                  >
                    {p.customImage ? (
                      <img
                        src={p.customImage}
                        alt={p.displayName}
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    ) : (
                      <ProductIllustration shape={p.shape} tint={p.tint} accent={accent} />
                    )}
                    <span className="inline-block text-[10px] font-semibold text-[#5A6175]">
                      {p.displayCategory}
                    </span>
                    <p className="text-xs font-bold text-[#121829] line-clamp-2">{p.displayName}</p>
                  </button>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold" style={{ color: accent }}>
                      {formatPrice(p.price, locale)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(p.id)}
                      className="rounded-lg px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                      style={{ backgroundColor: accent }}
                    >
                      {locale === "bn" ? "কার্টে দিন" : "Add"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "product" && activeProduct ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setTab("shop")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6175] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "সব পণ্যে ফিরুন" : "Back to shop"}</span>
            </button>
            <div className={cn("grid gap-4", isPhone ? "grid-cols-1" : "grid-cols-2")}>
              {activeProduct.customImage ? (
                <img
                  src={activeProduct.customImage}
                  alt={activeProduct.displayName}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ) : (
                <ProductIllustration
                  shape={activeProduct.shape}
                  tint={activeProduct.tint}
                  accent={accent}
                />
              )}
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#F5F3F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#5A6175]">
                  {activeProduct.displayCategory}
                </span>
                <h4 className="text-base font-extrabold text-[#121829]">{activeProduct.displayName}</h4>
                <p className="text-lg font-extrabold" style={{ color: accent }}>
                  {formatPrice(activeProduct.price, locale)}
                </p>
                <p className="text-xs text-[#5A6175] leading-relaxed">
                  {locale === "bn"
                    ? "ক্যাশ অন ডেলিভারি অথবা বিকাশ/নগদের মাধ্যমে সহজ পেমেন্ট। ঢাকার ভেতরে ২৪–৪৮ ঘণ্টায় ডেলিভারি।"
                    : "Cash on Delivery or bKash/Nagad supported. Fast delivery across Bangladesh."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct.id);
                    setTab("cart");
                  }}
                  className="min-h-[44px] w-full rounded-xl text-xs font-bold text-white cursor-pointer"
                  style={{ backgroundColor: accent }}
                >
                  {locale === "bn" ? "অর্ডার করুন" : "Order now"}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "cart" ? (
          <div className="space-y-3 rounded-xl bg-white p-4 border border-[#e5e2db]">
            <h4 className="text-sm font-extrabold text-[#121829]">
              {locale === "bn" ? "আপনার কার্ট ও চেকআউট প্রিভিউ" : "Cart & checkout preview"}
            </h4>
            {products.filter((p) => (cart[p.id] ?? 0) > 0).length === 0 ? (
              <p className="text-xs text-[#5A6175]">
                {locale === "bn" ? "কার্টে এখনো কোনো পণ্য নেই।" : "Your cart is empty."}
              </p>
            ) : (
              <div className="space-y-2">
                {products
                  .filter((p) => (cart[p.id] ?? 0) > 0)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 text-xs border-b border-[#f0ede6] pb-2"
                    >
                      <span className="font-semibold text-[#121829] truncate">{p.displayName}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({
                              ...prev,
                              [p.id]: Math.max(0, (prev[p.id] ?? 0) - 1),
                            }))
                          }
                          aria-label="Decrease"
                          className="h-6 w-6 rounded border border-[#d6d3cb] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-bold">{formatNumber(cart[p.id] ?? 0, locale)}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(p.id)}
                          aria-label="Increase"
                          className="h-6 w-6 rounded border border-[#d6d3cb] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setZone("dhaka")}
                className={cn(
                  "flex-1 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer",
                  zone === "dhaka"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                {locale === "bn" ? "ঢাকার ভেতরে (৳৭০)" : "Inside Dhaka (৳70)"}
              </button>
              <button
                type="button"
                onClick={() => setZone("outside")}
                className={cn(
                  "flex-1 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer",
                  zone === "outside"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                {locale === "bn" ? "ঢাকার বাইরে (৳১৩০)" : "Outside Dhaka (৳130)"}
              </button>
            </div>

            <div className="space-y-1 text-xs pt-2 border-t border-[#e5e2db]">
              <div className="flex justify-between text-[#5A6175]">
                <span>{locale === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
                <span>{formatPrice(cartSubtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-[#5A6175]">
                <span>{locale === "bn" ? "ডেলিভারি" : "Delivery"}</span>
                <span>{formatPrice(cartSubtotal > 0 ? deliveryFee : 0, locale)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-[#121829] text-sm pt-1">
                <span>{locale === "bn" ? "মোট" : "Total"}</span>
                <span>{formatPrice(cartSubtotal > 0 ? cartSubtotal + deliveryFee : 0, locale)}</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

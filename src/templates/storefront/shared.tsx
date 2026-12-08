"use client";

import * as React from "react";
import { Heart, Menu, Search, ShoppingBag, Star, User } from "lucide-react";
import { formatNumber, formatPrice } from "@/i18n/format";
import type { SFActions, SFData, SFProduct, SFTheme } from "./types";

export const t = (d: SFData, bn: string, en: string) => (d.locale === "bn" ? bn : en);

export function money(d: SFData, n: number) {
  return formatPrice(n, d.locale);
}

export function num(d: SFData, n: number) {
  return formatNumber(n, d.locale);
}

/** Pick product by index, cycling. */
export function pick(d: SFData, i: number): SFProduct {
  return d.products[i % d.products.length];
}

export function ProductImg({
  p,
  className,
  style,
}: {
  p: SFProduct;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={className} style={{ backgroundColor: p.tint, overflow: "hidden", ...style }}>
      {p.img ? (
        <img
          src={p.img}
          alt={p.name}
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-700 group-hover/card:scale-[1.06]"
        />
      ) : null}
    </div>
  );
}

export function Logo({ d, color, size = 28 }: { d: SFData; color?: string; size?: number }) {
  if (d.logoUrl) {
    return <img src={d.logoUrl} alt={d.shopName} style={{ height: size }} className="w-auto object-contain" />;
  }
  return (
    <span
      className="inline-flex items-center justify-center font-bold shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: size / 3.2,
        backgroundColor: d.accent,
        color: "#fff",
        fontSize: size * 0.48,
      }}
    >
      {d.shopName.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}

function CartButton({ d, a, color, bg }: { d: SFData; a: SFActions; color: string; bg?: string }) {
  return (
    <B
            onClick={() => a.go("cart")}
      className="relative inline-flex items-center justify-center cursor-pointer"
      style={{ color, width: 38, height: 38, borderRadius: 999, background: bg }}
      aria-label="cart"
    >
      <ShoppingBag size={19} strokeWidth={1.8} />
      {a.cartCount > 0 ? (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
          style={{ backgroundColor: d.accent }}
        >
          {num(d, a.cartCount)}
        </span>
      ) : null}
    </B>
  );
}

/**
 * Header variants, chosen by layout. Shared across all storefront pages so
 * shop / product / cart keep each template's identity.
 */
export function SFHeader({ d, a, th }: { d: SFData; a: SFActions; th: SFTheme }) {
  const navItems = [t(d, "হোম", "Home"), t(d, "সব পণ্য", "Shop"), ...d.categories.slice(0, 3)];
  const go = (i: number) => a.go(i === 0 ? "home" : "shop");
  const P = d.isPhone;

  // Centered-logo header (editorial, luxury, curated)
  if (d.layout === "editorial" || d.layout === "luxury" || d.layout === "curated") {
    return (
      <header style={{ borderBottom: `1px solid ${th.border}`, background: th.bg }}>
        {d.layout !== "curated" && !P ? (
          <div
            className="text-center text-[11px] py-2 tracking-[0.18em] uppercase"
            style={{ background: d.layout === "luxury" ? "#000" : d.primary, color: d.layout === "luxury" ? d.accent : "#fff" }}
          >
            {t(d, "সারা দেশে ক্যাশ অন ডেলিভারি  ·  ৩ দিনে ডেলিভারি", "Cash on delivery nationwide  ·  Delivered in 3 days")}
          </div>
        ) : null}
        <div className={P ? "flex items-center justify-between px-4 h-14" : "grid grid-cols-3 items-center px-10 h-20"}>
          {P ? (
            <Menu size={20} style={{ color: th.text }} />
          ) : (
            <nav className="flex gap-6 text-[13px]" style={{ color: th.muted }}>
              {navItems.slice(0, 4).map((n, i) => (
                <B key={n} onClick={() => go(i)} className="cursor-pointer hover:opacity-70 tracking-wide">
                  {n}
                </B>
              ))}
            </nav>
          )}
          <B onClick={() => a.go("home")} className="justify-self-center cursor-pointer">
            {d.logoUrl ? (
              <Logo d={d} size={P ? 28 : 36} />
            ) : (
              <span
                style={{
                  fontFamily: th.display,
                  color: th.text,
                  fontSize: P ? 22 : 32,
                  letterSpacing: d.layout === "luxury" ? "0.22em" : "-0.01em",
                  textTransform: d.layout === "luxury" ? "uppercase" : "none",
                }}
              >
                {d.shopName}
              </span>
            )}
          </B>
          <div className="justify-self-end flex items-center gap-2" style={{ color: th.text }}>
            {!P ? <Search size={18} strokeWidth={1.6} /> : null}
            {!P ? <User size={18} strokeWidth={1.6} className="mx-2" /> : null}
            <CartButton d={d} a={a} color={th.text} />
          </div>
        </div>
      </header>
    );
  }

  // Dark bar header (tech, street)
  if (d.layout === "tech" || d.layout === "street") {
    const dark = d.layout === "tech";
    return (
      <header
        style={{
          background: dark ? "rgba(7,9,15,0.9)" : "#0B0B0B",
          color: "#fff",
          borderBottom: dark ? `1px solid ${th.border}` : "none",
        }}
      >
        <div className={P ? "flex items-center justify-between px-4 h-14" : "flex items-center justify-between px-10 h-16"}>
          <B onClick={() => a.go("home")} className="flex items-center gap-2.5 cursor-pointer">
            <Logo d={d} size={P ? 26 : 30} />
            <span style={{ fontFamily: th.display, fontWeight: 700, fontSize: P ? 16 : 19, letterSpacing: d.layout === "street" ? "0.06em" : "-0.01em", textTransform: d.layout === "street" ? "uppercase" : "none" }}>
              {d.shopName}
            </span>
          </B>
          {!P ? (
            <nav className="flex gap-7 text-[13px] text-white/70" style={{ fontFamily: th.body, textTransform: d.layout === "street" ? "uppercase" : "none", letterSpacing: d.layout === "street" ? "0.08em" : 0 }}>
              {navItems.map((n, i) => (
                <B key={n} onClick={() => go(i)} className="cursor-pointer hover:text-white">
                  {n}
                </B>
              ))}
            </nav>
          ) : null}
          <div className="flex items-center gap-1.5">
            {!P && dark ? (
              <div className="flex items-center gap-2 rounded-lg px-3 h-9 text-[12px] text-white/50 mr-2" style={{ background: "#151a27", border: `1px solid ${th.border}`, width: 220 }}>
                <Search size={14} /> {t(d, "গ্যাজেট খুঁজুন…", "Search gear…")}
              </div>
            ) : null}
            <CartButton d={d} a={a} color="#fff" />
          </div>
        </div>
      </header>
    );
  }

  // Search-first header (organic, clinic)
  if (d.layout === "organic" || d.layout === "clinic") {
    return (
      <header style={{ background: d.layout === "organic" ? d.primary : "#fff", borderBottom: `1px solid ${th.border}` }}>
        <div className={P ? "flex items-center gap-3 px-4 h-14" : "flex items-center gap-8 px-10 h-[72px]"}>
          <B onClick={() => a.go("home")} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <Logo d={d} size={P ? 26 : 32} />
            <span style={{ fontFamily: th.display, fontWeight: 800, fontSize: P ? 16 : 20, color: d.layout === "organic" ? "#fff" : th.text }}>{d.shopName}</span>
          </B>
          <div
            className="flex-1 flex items-center gap-2 px-4 text-[13px]"
            style={{
              height: P ? 36 : 44,
              borderRadius: th.btnRadius,
              background: d.layout === "organic" ? "#fff" : "#F1F6F9",
              color: th.muted,
              display: P ? "none" : "flex",
            }}
          >
            <Search size={16} /> {t(d, "পণ্যের নাম লিখে খুঁজুন…", "Search for products…")}
            <span className="ml-auto text-[12px] font-semibold px-3 py-1.5 text-white" style={{ background: d.accent, borderRadius: th.btnRadius }}>
              {t(d, "খুঁজুন", "Search")}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            {!P ? (
              <span className="text-[12px] mr-3" style={{ color: d.layout === "organic" ? "rgba(255,255,255,.85)" : th.muted }}>
                {t(d, "হটলাইন: ০১৭০০-০০০০০০", "Hotline: 01700-000000")}
              </span>
            ) : null}
            <CartButton d={d} a={a} color={d.layout === "organic" ? "#fff" : th.text} bg={d.layout === "organic" ? "rgba(255,255,255,.14)" : "#F1F6F9"} />
          </div>
        </div>
        {!P ? (
          <div className="flex gap-6 px-10 h-11 items-center text-[13px] font-semibold" style={{ background: d.layout === "organic" ? "rgba(0,0,0,.18)" : "#fff", color: d.layout === "organic" ? "#fff" : th.text, borderTop: `1px solid ${d.layout === "organic" ? "transparent" : th.border}` }}>
            {navItems.map((n, i) => (
              <B key={n} onClick={() => go(i)} className="cursor-pointer opacity-90 hover:opacity-100">
                {n}
              </B>
            ))}
            <span className="ml-auto text-[12px] font-bold px-2.5 py-1 rounded-md" style={{ background: d.accent, color: "#fff" }}>
              {t(d, "আজকের অফার", "Today's deals")}
            </span>
          </div>
        ) : null}
      </header>
    );
  }

  // Default rounded floating header (botanical, warm, playful)
  return (
    <header className={P ? "px-3 pt-3" : "px-8 pt-5"} style={{ background: th.bg }}>
      <div
        className={P ? "flex items-center justify-between px-4 h-12" : "flex items-center justify-between px-7 h-16"}
        style={{ background: th.surface, borderRadius: th.btnRadius === "999px" ? 999 : 18, border: `1px solid ${th.border}`, boxShadow: "0 6px 24px -14px rgba(0,0,0,.18)" }}
      >
        <B onClick={() => a.go("home")} className="flex items-center gap-2.5 cursor-pointer">
          <Logo d={d} size={P ? 26 : 32} />
          <span style={{ fontFamily: th.display, fontWeight: th.headingWeight, fontSize: P ? 17 : 22, color: th.text }}>{d.shopName}</span>
        </B>
        {!P ? (
          <nav className="flex gap-7 text-[13.5px] font-medium" style={{ color: th.muted }}>
            {navItems.slice(0, 4).map((n, i) => (
              <B key={n} onClick={() => go(i)} className="cursor-pointer hover:opacity-70">
                {n}
              </B>
            ))}
          </nav>
        ) : null}
        <div className="flex items-center gap-1" style={{ color: th.text }}>
          {!P ? <Heart size={18} strokeWidth={1.8} className="mr-2" /> : null}
          <CartButton d={d} a={a} color="#fff" bg={d.primary} />
        </div>
      </div>
    </header>
  );
}

/** Generic product card, styled by theme. */
export function SFCard({ d, a, th, p, ratio = "4/5" }: { d: SFData; a: SFActions; th: SFTheme; p: SFProduct; ratio?: string }) {
  const minimal = d.layout === "editorial" || d.layout === "luxury" || d.layout === "street";
  return (
    <div
      className="group/card flex flex-col cursor-pointer"
      onClick={() => a.go("product", p.id)}
      style={{
        background: minimal ? "transparent" : th.surface,
        borderRadius: th.radius,
        border: minimal ? "none" : `1px solid ${th.border}`,
        padding: minimal ? 0 : d.isPhone ? 8 : 10,
      }}
    >
      <div className="relative">
        <ProductImg p={p} className="w-full" style={{ aspectRatio: ratio, borderRadius: minimal ? th.radius : `calc(${th.radius} - 6px)` }} />
        {p.tag ? (
          <span
            className="absolute top-2.5 left-2.5 text-[10px] font-bold px-2 py-1"
            style={{
              background: d.layout === "luxury" ? "#000" : d.accent,
              color: d.layout === "luxury" ? d.accent : "#fff",
              borderRadius: th.btnRadius === "0px" ? 0 : 999,
              letterSpacing: minimal ? "0.1em" : 0,
              textTransform: minimal ? "uppercase" : "none",
            }}
          >
            {p.tag}
          </span>
        ) : null}
      </div>
      <div className={minimal ? "pt-3" : "pt-3 px-1 pb-1"}>
        <p className="text-[11px] mb-1" style={{ color: th.muted, letterSpacing: minimal ? "0.12em" : 0, textTransform: minimal ? "uppercase" : "none" }}>
          {p.category}
        </p>
        <p className="text-[14px] leading-snug line-clamp-1" style={{ color: th.text, fontWeight: minimal ? 500 : 650 }}>
          {p.name}
        </p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[14px] font-bold" style={{ color: d.layout === "luxury" ? d.accent : th.text }}>
              {money(d, p.price)}
            </span>
            {p.oldPrice ? (
              <span className="text-[11px] line-through" style={{ color: th.muted }}>
                {money(d, p.oldPrice)}
              </span>
            ) : null}
          </div>
          {!minimal ? (
            <B
                            onClick={(e) => {
                e.stopPropagation();
                a.addToCart(p.id);
              }}
              className="text-[11px] font-bold px-3 h-7 cursor-pointer text-white"
              style={{ background: d.primary, borderRadius: th.btnRadius }}
            >
              + {t(d, "কার্ট", "Add")}
            </B>
          ) : (
            <span className="flex items-center gap-0.5 text-[11px]" style={{ color: th.muted }}>
              <Star size={11} fill="currentColor" /> {p.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function SectionTitle({ d, th, title, sub, align = "left" }: { d: SFData; th: SFTheme; title: string; sub?: string; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "text-center mb-8" : "mb-7 flex items-end justify-between gap-4"}>
      <div>
        {sub ? (
          <p className="text-[11px] mb-2 tracking-[0.2em] uppercase" style={{ color: d.accent }}>
            {sub}
          </p>
        ) : null}
        <h3
          style={{
            fontFamily: th.display,
            fontWeight: th.headingWeight,
            color: th.text,
            fontSize: d.isPhone ? 24 : 34,
            lineHeight: 1.1,
            textTransform: th.headingCase === "upper" ? "uppercase" : "none",
            letterSpacing: th.headingCase === "upper" ? "0.04em" : "-0.01em",
          }}
        >
          {title}
        </h3>
      </div>
    </div>
  );
}

export function SFFooter({ d, th }: { d: SFData; th: SFTheme }) {
  const dark = th.dark || d.layout === "street";
  return (
    <footer
      className={d.isPhone ? "px-5 py-8 mt-10" : "px-10 py-12 mt-16"}
      style={{ background: dark ? "#000" : d.primary, color: "rgba(255,255,255,.75)" }}
    >
      <div className={d.isPhone ? "space-y-6" : "grid grid-cols-4 gap-10"}>
        <div className="col-span-2 max-w-sm">
          <p style={{ fontFamily: th.display, fontSize: 24, color: "#fff", fontWeight: th.headingWeight }}>{d.shopName}</p>
          <p className="text-[13px] mt-2 leading-relaxed">{d.aboutText || d.tagline}</p>
        </div>
        <div className="text-[13px] space-y-2">
          <p className="text-white font-semibold mb-3">{t(d, "সাহায্য", "Help")}</p>
          <p>{t(d, "অর্ডার ট্র্যাক", "Track order")}</p>
          <p>{t(d, "ডেলিভারি তথ্য", "Delivery info")}</p>
          <p>{t(d, "রিটার্ন পলিসি", "Returns")}</p>
        </div>
        <div className="text-[13px] space-y-2">
          <p className="text-white font-semibold mb-3">{t(d, "পেমেন্ট", "We accept")}</p>
          <div className="flex flex-wrap gap-1.5">
            {["bKash", "Nagad", "COD"].map((x) => (
              <span key={x} className="px-2 py-1 rounded text-[11px] font-bold bg-white/10 text-white">
                {x}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="text-[11px] mt-10 pt-5 border-t border-white/10">© {d.shopName}</p>
    </footer>
  );
}

/** Non-<button> clickable, so storefronts can sit inside links/buttons (thumbnails). */
const HAS_DISPLAY = /(^|\s)(flex|inline-flex|block|grid|inline-block|hidden)(\s|$)/;
export function B({ children, className = "", ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  const cls = HAS_DISPLAY.test(className) ? className : `inline-flex items-center justify-center ${className}`;
  return (
    <span role="button" tabIndex={-1} className={cls} {...rest}>
      {children}
    </span>
  );
}

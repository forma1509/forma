"use client";

import * as React from "react";
import { ChevronRight, Minus, Plus, ShieldCheck, SlidersHorizontal, Star, Truck } from "lucide-react";
import type { SFActions, SFData, SFTheme } from "./types";
import { ProductImg, SFCard, money, num, t } from "./shared";
import { B } from "./shared";

type PageProps = { d: SFData; a: SFActions; th: SFTheme; productId?: string; cart?: Record<string, number> };

const head = (th: SFTheme, size: number): React.CSSProperties => ({
  fontFamily: th.display,
  fontWeight: th.headingWeight,
  color: th.text,
  fontSize: size,
  lineHeight: 1.1,
  textTransform: th.headingCase === "upper" ? "uppercase" : "none",
  letterSpacing: th.headingCase === "upper" ? "0.03em" : "-0.01em",
});

export function ShopPage({ d, a, th }: PageProps) {
  const P = d.isPhone;
  const list = [...d.products, ...d.products.slice().reverse()];
  return (
    <section className={P ? "px-4 pt-6" : "px-10 pt-10"}>
      <p className="text-[12px] flex items-center gap-1" style={{ color: th.muted }}>
        {t(d, "হোম", "Home")} <ChevronRight size={12} /> {t(d, "সব পণ্য", "Shop")}
      </p>
      <div className="flex items-end justify-between mt-3 mb-6">
        <h2 style={head(th, P ? 28 : 40)}>{t(d, "সব পণ্য", "All products")}</h2>
        <span className="text-[13px]" style={{ color: th.muted }}>
          {num(d, list.length)} {t(d, "টি পণ্য", "items")}
        </span>
      </div>
      <div className={P ? "" : "grid grid-cols-[220px_1fr] gap-10"}>
        {!P ? (
          <aside className="space-y-6 text-[13px]" style={{ color: th.text }}>
            <div>
              <p className="font-semibold mb-3 flex items-center gap-2">
                <SlidersHorizontal size={14} /> {t(d, "ক্যাটাগরি", "Category")}
              </p>
              {d.categories.map((c, i) => (
                <label key={c} className="flex items-center gap-2 py-1.5" style={{ color: th.muted }}>
                  <span className="h-4 w-4 inline-block" style={{ border: `1.5px solid ${i === 0 ? d.accent : th.border}`, background: i === 0 ? d.accent : "transparent", borderRadius: 4 }} />
                  {c}
                </label>
              ))}
            </div>
            <div>
              <p className="font-semibold mb-3">{t(d, "দাম", "Price")}</p>
              <div className="h-1 rounded-full relative" style={{ background: th.border }}>
                <span className="absolute left-[10%] right-[30%] h-1 rounded-full" style={{ background: d.accent }} />
              </div>
              <div className="flex justify-between mt-2 text-[12px]" style={{ color: th.muted }}>
                <span>{money(d, 200)}</span>
                <span>{money(d, 5000)}</span>
              </div>
            </div>
          </aside>
        ) : (
          <div className="flex gap-2 overflow-hidden mb-5">
            {d.categories.map((c, i) => (
              <span key={c} className="shrink-0 text-[12px] px-3 py-1.5" style={{ borderRadius: th.btnRadius, background: i === 0 ? d.primary : th.surface, color: i === 0 ? "#fff" : th.text, border: `1px solid ${i === 0 ? d.primary : th.border}` }}>
                {c}
              </span>
            ))}
          </div>
        )}
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-3 gap-6"}>
          {list.slice(0, P ? 6 : 6).map((p, i) => (
            <SFCard key={p.id + i} d={d} a={a} th={th} p={p} ratio={d.layout === "editorial" ? "3/4" : "1/1"} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductPage({ d, a, th, productId }: PageProps) {
  const P = d.isPhone;
  const p = d.products.find((x) => x.id === productId) ?? d.products[0];
  const [qty, setQty] = React.useState(1);
  const sizes = ["S", "M", "L", "XL"];
  return (
    <section className={P ? "px-4 pt-5" : "px-10 pt-10 grid grid-cols-2 gap-14"}>
      <div className={P ? "" : "grid grid-cols-[80px_1fr] gap-4"}>
        {!P ? (
          <div className="space-y-3">
            {d.products.slice(0, 4).map((x, i) => (
              <ProductImg key={x.id} p={i === 0 ? p : x} style={{ aspectRatio: "1/1", borderRadius: th.radius, outline: i === 0 ? `2px solid ${d.accent}` : "none", outlineOffset: 2 }} />
            ))}
          </div>
        ) : null}
        <ProductImg p={p} style={{ aspectRatio: d.layout === "editorial" ? "4/5" : "1/1", borderRadius: th.radius }} />
      </div>
      <div className={P ? "pt-5" : "pt-4"}>
        <p className="text-[12px] tracking-[0.15em] uppercase" style={{ color: d.accent }}>
          {p.category}
        </p>
        <h2 className="mt-2" style={head(th, P ? 26 : 38)}>
          {p.name}
        </h2>
        <div className="flex items-center gap-2 mt-3 text-[13px]" style={{ color: th.muted }}>
          <span className="flex" style={{ color: "#F5A623" }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={14} fill="currentColor" />
            ))}
          </span>
          {p.rating.toFixed(1)} · {num(d, 128)} {t(d, "রিভিউ", "reviews")}
        </div>
        <div className="flex items-baseline gap-3 mt-5">
          <span className="text-[28px] font-bold" style={{ color: th.text }}>
            {money(d, p.price)}
          </span>
          {p.oldPrice ? (
            <span className="text-[16px] line-through" style={{ color: th.muted }}>
              {money(d, p.oldPrice)}
            </span>
          ) : null}
        </div>
        {d.layout === "editorial" || d.layout === "street" ? (
          <div className="mt-6">
            <p className="text-[13px] font-semibold mb-2" style={{ color: th.text }}>
              {t(d, "সাইজ", "Size")}
            </p>
            <div className="flex gap-2">
              {sizes.map((s, i) => (
                <span key={s} className="h-11 w-14 flex items-center justify-center text-[13px] font-semibold" style={{ border: `1.5px solid ${i === 1 ? th.text : th.border}`, background: i === 1 ? th.text : "transparent", color: i === 1 ? th.bg : th.text, borderRadius: th.btnRadius === "999px" ? 999 : th.btnRadius }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <p className="mt-6 text-[14px] leading-relaxed" style={{ color: th.muted }}>
          {d.tagline}. {t(d, "যত্নের সাথে প্যাক করে সারা দেশে পাঠানো হয়।", "Carefully packed and shipped nationwide.")}
        </p>
        <div className="flex gap-3 mt-7">
          <div className="flex items-center h-12" style={{ border: `1.5px solid ${th.border}`, borderRadius: th.btnRadius, color: th.text }}>
            <B onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-full flex items-center justify-center cursor-pointer">
              <Minus size={15} />
            </B>
            <span className="w-8 text-center font-semibold">{num(d, qty)}</span>
            <B onClick={() => setQty((q) => q + 1)} className="w-11 h-full flex items-center justify-center cursor-pointer">
              <Plus size={15} />
            </B>
          </div>
          <B
                        onClick={() => {
              for (let i = 0; i < qty; i++) a.addToCart(p.id);
              a.go("cart");
            }}
            className="flex-1 h-12 text-[14px] font-bold text-white cursor-pointer"
            style={{ background: d.primary, borderRadius: th.btnRadius }}
          >
            {t(d, "অর্ডার করুন", "Buy now")}
          </B>
        </div>
        <div className="mt-6 space-y-3 text-[13px]" style={{ color: th.text }}>
          <p className="flex items-center gap-2">
            <Truck size={16} style={{ color: d.accent }} /> {t(d, "ঢাকায় ৭০ টাকা, ঢাকার বাইরে ১৩০ টাকা ডেলিভারি", "Delivery ৳70 in Dhaka, ৳130 outside")}
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck size={16} style={{ color: d.accent }} /> {t(d, "ক্যাশ অন ডেলিভারি ও বিকাশ/নগদ", "Cash on delivery, bKash & Nagad")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function CartPage({ d, a, th, cart = {} }: PageProps) {
  const P = d.isPhone;
  const [zone, setZone] = React.useState<"dhaka" | "outside">("dhaka");
  const items = d.products.filter((p) => (cart[p.id] ?? 0) > 0);
  const subtotal = items.reduce((s, p) => s + p.price * (cart[p.id] ?? 0), 0);
  const fee = zone === "dhaka" ? 70 : 130;
  const box: React.CSSProperties = { background: th.surface, border: `1px solid ${th.border}`, borderRadius: th.radius };
  return (
    <section className={P ? "px-4 pt-6" : "px-10 pt-10"}>
      <h2 className="mb-6" style={head(th, P ? 26 : 36)}>
        {t(d, "চেকআউট", "Checkout")}
      </h2>
      <div className={P ? "space-y-4" : "grid grid-cols-[1.3fr_1fr] gap-8"}>
        <div className="p-6 space-y-4" style={box}>
          <p className="font-semibold text-[15px]" style={{ color: th.text }}>
            {t(d, "ডেলিভারি তথ্য", "Delivery details")}
          </p>
          {[t(d, "আপনার নাম", "Full name"), t(d, "মোবাইল নম্বর", "Phone number"), t(d, "সম্পূর্ণ ঠিকানা", "Full address")].map((ph) => (
            <div key={ph} className="h-12 px-4 flex items-center text-[13px]" style={{ border: `1px solid ${th.border}`, borderRadius: th.btnRadius === "999px" ? 14 : th.btnRadius, color: th.muted, background: th.dark ? "#0000" : "#fff" }}>
              {ph}
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            {(["dhaka", "outside"] as const).map((z) => (
              <B key={z} onClick={() => setZone(z)} className="h-12 text-[13px] font-semibold cursor-pointer" style={{ borderRadius: th.btnRadius === "999px" ? 14 : th.btnRadius, border: `1.5px solid ${zone === z ? d.accent : th.border}`, color: zone === z ? d.accent : th.text, background: zone === z ? `${d.accent}12` : "transparent" }}>
                {z === "dhaka" ? t(d, "ঢাকার ভেতরে", "Inside Dhaka") : t(d, "ঢাকার বাইরে", "Outside Dhaka")}
              </B>
            ))}
          </div>
          <p className="font-semibold text-[15px] pt-2" style={{ color: th.text }}>
            {t(d, "পেমেন্ট", "Payment")}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {["COD", "bKash", "Nagad"].map((m, i) => (
              <span key={m} className="h-11 flex items-center justify-center text-[13px] font-bold" style={{ borderRadius: 10, border: `1.5px solid ${i === 0 ? d.primary : th.border}`, color: i === 0 ? d.primary : th.text, background: th.dark && i === 0 ? "#fff" : "transparent" }}>
                {m}
              </span>
            ))}
          </div>
        </div>
        <div className="p-6 h-max" style={box}>
          <p className="font-semibold text-[15px] mb-4" style={{ color: th.text }}>
            {t(d, "অর্ডার সারাংশ", "Order summary")}
          </p>
          {items.length === 0 ? (
            <p className="text-[13px]" style={{ color: th.muted }}>
              {t(d, "কার্ট খালি", "Your cart is empty")}
            </p>
          ) : (
            items.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-3" style={{ borderBottom: `1px solid ${th.border}` }}>
                <ProductImg p={p} className="shrink-0" style={{ width: 52, height: 52, borderRadius: 10 }} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold line-clamp-1" style={{ color: th.text }}>
                    {p.name}
                  </p>
                  <p className="text-[12px]" style={{ color: th.muted }}>
                    × {num(d, cart[p.id] ?? 0)}
                  </p>
                </div>
                <span className="text-[13px] font-bold" style={{ color: th.text }}>
                  {money(d, p.price * (cart[p.id] ?? 0))}
                </span>
              </div>
            ))
          )}
          <div className="space-y-2 text-[13px] mt-4" style={{ color: th.muted }}>
            <p className="flex justify-between">
              <span>{t(d, "সাবটোটাল", "Subtotal")}</span>
              <span>{money(d, subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span>{t(d, "ডেলিভারি", "Delivery")}</span>
              <span>{money(d, fee)}</span>
            </p>
            <p className="flex justify-between text-[16px] font-bold pt-2" style={{ color: th.text, borderTop: `1px solid ${th.border}` }}>
              <span>{t(d, "মোট", "Total")}</span>
              <span>{money(d, subtotal + fee)}</span>
            </p>
          </div>
          <B onClick={() => a.go("home")} className="w-full h-12 mt-5 text-[14px] font-bold text-white cursor-pointer" style={{ background: d.primary, borderRadius: th.btnRadius }}>
            {t(d, "অর্ডার কনফার্ম করুন", "Confirm order")}
          </B>
        </div>
      </div>
    </section>
  );
}

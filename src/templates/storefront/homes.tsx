"use client";

import * as React from "react";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Cpu,
  Flame,
  Gift,
  Leaf,
  Minus,
  Pill,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Truck,
  Zap,
} from "lucide-react";
import type { SFActions, SFData, SFTheme } from "./types";
import { MONO } from "./types";
import { ProductImg, SFCard, SectionTitle, money, num, pick, t } from "./shared";
import { B } from "./shared";

type HomeProps = { d: SFData; a: SFActions; th: SFTheme };

const H = (th: SFTheme, size: number, extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: th.display,
  fontWeight: th.headingWeight,
  color: th.text,
  fontSize: size,
  lineHeight: 1.04,
  textTransform: th.headingCase === "upper" ? "uppercase" : "none",
  letterSpacing: th.headingCase === "upper" ? "0.02em" : "-0.02em",
  ...extra,
});

function Btn({ d, th, children, onClick, variant = "solid", color }: { d: SFData; th: SFTheme; children: React.ReactNode; onClick?: () => void; variant?: "solid" | "ghost"; color?: string }) {
  const c = color || d.primary;
  return (
    <B
            onClick={onClick}
      className="inline-flex items-center gap-2 font-semibold cursor-pointer transition-transform active:scale-[.98]"
      style={{
        height: d.isPhone ? 42 : 50,
        padding: d.isPhone ? "0 18px" : "0 26px",
        fontSize: d.isPhone ? 13 : 14,
        borderRadius: th.btnRadius,
        background: variant === "solid" ? c : "transparent",
        color: variant === "solid" ? "#fff" : c,
        border: variant === "ghost" ? `1.5px solid ${c}` : "none",
      }}
    >
      {children}
    </B>
  );
}

/* Optional sections chosen in the customizer */
function Extras({ d, th }: { d: SFData; th: SFTheme }) {
  const P = d.isPhone;
  const pad = P ? "px-5" : "px-10";
  return (
    <>
      {d.sections.includes("reviews") ? (
        <section className={`${pad} ${P ? "mt-12" : "mt-20"}`}>
          <SectionTitle d={d} th={th} title={t(d, "ক্রেতারা যা বলছেন", "What customers say")} align="center" />
          <div className={P ? "space-y-3" : "grid grid-cols-3 gap-5"}>
            {[
              t(d, "প্যাকেজিং অসাধারণ, প্রোডাক্ট ছবির মতোই। আবার অর্ডার করব।", "Lovely packaging and exactly like the photos. Ordering again."),
              t(d, "ঢাকার বাইরে থেকেও ২ দিনে পেয়েছি। ক্যাশ অন ডেলিভারি সুবিধা দারুণ।", "Got it in 2 days outside Dhaka. Cash on delivery is a big plus."),
              t(d, "কাস্টমার সার্ভিস খুব দ্রুত উত্তর দেয়। মান নিয়ে কোনো অভিযোগ নেই।", "Very quick replies and the quality is spot on."),
            ].map((q, i) => (
              <div key={i} className="p-6" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: th.radius }}>
                <div className="flex gap-0.5 mb-3" style={{ color: d.accent }}>
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} size={13} fill="currentColor" />
                  ))}
                </div>
                <p className="text-[14px] leading-relaxed" style={{ color: th.text }}>
                  “{q}”
                </p>
                <p className="text-[12px] mt-4" style={{ color: th.muted }}>
                  {[t(d, "নুসরাত, ঢাকা", "Nusrat, Dhaka"), t(d, "রাকিব, চট্টগ্রাম", "Rakib, Chattogram"), t(d, "তানিয়া, সিলেট", "Tania, Sylhet")][i]}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {d.sections.includes("about") ? (
        <section className={`${pad} ${P ? "mt-12" : "mt-20"}`}>
          <div className={P ? "p-6" : "p-12 grid grid-cols-2 gap-12 items-center"} style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: th.radius }}>
            <h3 style={H(th, P ? 24 : 36)}>{t(d, `${d.shopName}-এর গল্প`, `The ${d.shopName} story`)}</h3>
            <p className="text-[14px] leading-relaxed mt-3" style={{ color: th.muted }}>
              {d.aboutText || d.tagline}
            </p>
          </div>
        </section>
      ) : null}
      {d.sections.includes("faq") ? (
        <section className={`${pad} ${P ? "mt-12" : "mt-20"} max-w-3xl mx-auto`}>
          <SectionTitle d={d} th={th} title={t(d, "সাধারণ প্রশ্ন", "Questions")} align="center" />
          {[
            t(d, "ডেলিভারি কত দিনে পাব?", "How long does delivery take?"),
            t(d, "ক্যাশ অন ডেলিভারি আছে?", "Do you offer cash on delivery?"),
            t(d, "প্রোডাক্ট পছন্দ না হলে কী করব?", "What if I don't like the product?"),
          ].map((q) => (
            <div key={q} className="flex justify-between items-center py-4 text-[14px]" style={{ borderBottom: `1px solid ${th.border}`, color: th.text }}>
              {q} <Plus size={16} style={{ color: th.muted }} />
            </div>
          ))}
        </section>
      ) : null}
    </>
  );
}

/* ─────────────────────────── 1. EDITORIAL (fashion, home decor) ─────────────────────────── */
export function EditorialHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  return (
    <div>
      <section className={P ? "" : "grid grid-cols-[1.05fr_1fr] min-h-[620px]"}>
        <div className={P ? "px-5 pt-10 pb-8" : "px-14 py-16 flex flex-col justify-center"}>
          <p className="text-[11px] tracking-[0.3em] uppercase mb-6" style={{ color: th.muted }}>
            {d.tagline}
          </p>
          <h1 style={H(th, P ? 42 : 76, { lineHeight: 0.98 })}>{d.heroTitle}</h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed" style={{ color: th.muted }}>
            {d.heroSubtitle}
          </p>
          <div className="mt-9 flex gap-3">
            <Btn d={d} th={th} onClick={() => a.go("shop")} color={th.text}>
              {t(d, "কালেকশন দেখুন", "Shop the collection")} <ArrowRight size={16} />
            </Btn>
            {!P ? (
              <Btn d={d} th={th} variant="ghost" color={th.text} onClick={() => a.go("shop")}>
                {t(d, "নতুন এসেছে", "New arrivals")}
              </Btn>
            ) : null}
          </div>
        </div>
        <div className="relative" style={{ minHeight: P ? 360 : undefined }}>
          {d.heroImg ? <img src={d.heroImg} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
          <div className="absolute bottom-6 left-6 px-4 py-3 text-[12px]" style={{ background: th.bg, color: th.text }}>
            <span className="tracking-[0.18em] uppercase" style={{ color: th.muted }}>
              {t(d, "সিজন ২৬", "Season ’26")}
            </span>
            <p style={{ fontFamily: th.display, fontSize: 20 }}>{pick(d, 0).name}</p>
          </div>
        </div>
      </section>

      <div className="overflow-hidden py-4" style={{ borderTop: `1px solid ${th.border}`, borderBottom: `1px solid ${th.border}` }}>
        <div className="flex gap-12 whitespace-nowrap animate-[formaMarquee_28s_linear_infinite] w-max text-[13px] tracking-[0.25em] uppercase" style={{ color: th.muted }}>
          {[...d.categories, ...d.categories, ...d.categories, ...d.categories].map((c, i) => (
            <span key={i}>✦ {c}</span>
          ))}
        </div>
      </div>

      <section className={P ? "px-5 mt-12" : "px-14 mt-20"}>
        <div className="flex items-end justify-between mb-8">
          <h3 style={H(th, P ? 28 : 44)}>{t(d, "এই সপ্তাহের বাছাই", "Edited this week")}</h3>
          <B onClick={() => a.go("shop")} className="text-[12px] tracking-[0.18em] uppercase underline underline-offset-8 cursor-pointer" style={{ color: th.text }}>
            {t(d, "সব দেখুন", "View all")}
          </B>
        </div>
        <div className={P ? "grid grid-cols-2 gap-x-3 gap-y-8" : "grid grid-cols-4 gap-x-6 gap-y-10"}>
          {d.products.slice(0, 4).map((p) => (
            <SFCard key={p.id} d={d} a={a} th={th} p={p} ratio="3/4" />
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-14" : "px-14 mt-24 grid grid-cols-2 gap-6"}>
        {d.categories.slice(0, 2).map((c, i) => (
          <B key={c} onClick={() => a.go("shop")} className="group/card relative block w-full overflow-hidden cursor-pointer mb-4" style={{ aspectRatio: P ? "4/3" : "5/4" }}>
            <ProductImg p={pick(d, i + 1)} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <div className="absolute bottom-7 left-7 text-left text-white">
              <p className="text-[11px] tracking-[0.25em] uppercase opacity-80">{t(d, "কালেকশন", "Collection")}</p>
              <p style={{ fontFamily: th.display, fontSize: P ? 28 : 40 }}>{c}</p>
            </div>
          </B>
        ))}
      </section>

      {!P ? (
        <section className="px-14 mt-20 grid grid-cols-3" style={{ borderTop: `1px solid ${th.border}` }}>
          {[
            [Truck, t(d, "সারা দেশে ডেলিভারি", "Nationwide delivery")],
            [RotateCcw, t(d, "৭ দিনে সহজ রিটার্ন", "7-day easy returns")],
            [ShieldCheck, t(d, "নিরাপদ পেমেন্ট", "Secure payments")],
          ].map(([Ic, label], i) => {
            const Icon = Ic as typeof Truck;
            return (
              <div key={i} className="py-8 flex items-center gap-3 text-[13px]" style={{ color: th.text }}>
                <Icon size={18} strokeWidth={1.5} /> {label as string}
              </div>
            );
          })}
        </section>
      ) : null}
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 2. BOTANICAL (cosmetics) ─────────────────────────── */
export function BotanicalHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  const hero = pick(d, 0);
  return (
    <div>
      <section className={P ? "px-4 pt-5" : "px-8 pt-6"}>
        <div className={P ? "p-6 pb-0 overflow-hidden" : "grid grid-cols-2 items-center px-16 py-14 overflow-hidden"} style={{ background: `linear-gradient(135deg, ${d.accent}22, #FFE9E3 55%, #FFF6EF)`, borderRadius: 36 }}>
          <div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full bg-white/80" style={{ color: d.primary }}>
              <Leaf size={13} /> {d.tagline}
            </span>
            <h1 className="mt-5" style={H(th, P ? 34 : 60, { lineHeight: 1.08 })}>
              {d.heroTitle}
            </h1>
            <p className="mt-4 text-[15px] max-w-md leading-relaxed" style={{ color: th.muted }}>
              {d.heroSubtitle}
            </p>
            <div className="mt-7 flex items-center gap-4">
              <Btn d={d} th={th} onClick={() => a.go("shop")}>
                {t(d, "এখনই কিনুন", "Shop skincare")} <ArrowRight size={16} />
              </Btn>
              {!P ? (
                <div className="flex items-center gap-2 text-[12px]" style={{ color: th.muted }}>
                  <div className="flex -space-x-2">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-8 w-8 rounded-full border-2 border-white" style={{ background: ["#F9C9B8", "#E8B49A", "#C99178"][i] }} />
                    ))}
                  </div>
                  <span>
                    <b style={{ color: th.text }}>{num(d, 12)}k+</b> {t(d, "সন্তুষ্ট ক্রেতা", "happy customers")}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
          <div className={P ? "relative h-[260px] mt-6" : "relative h-[440px]"}>
            <div className="absolute inset-x-6 bottom-0 top-6 rounded-t-full overflow-hidden" style={{ background: "#fff" }}>
              {d.heroImg ? <img src={d.heroImg} alt="" className="h-full w-full object-cover" /> : null}
            </div>
            <div className="absolute left-0 top-16 bg-white rounded-2xl px-4 py-3 shadow-lg text-[12px] animate-forma-float">
              <p className="font-bold" style={{ color: th.text }}>{hero.name}</p>
              <p style={{ color: d.accent }} className="font-bold">
                {money(d, hero.price)}
              </p>
            </div>
            {!P ? (
              <div className="absolute right-0 bottom-20 bg-white rounded-2xl px-4 py-3 shadow-lg text-[12px] flex items-center gap-2">
                <BadgeCheck size={18} style={{ color: d.accent }} /> {t(d, "১০০% অথেনটিক", "100% authentic")}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className={P ? "px-5 mt-10" : "px-16 mt-16"}>
        <div className="flex gap-3 overflow-hidden">
          {d.categories.map((c, i) => (
            <B key={c} onClick={() => a.go("shop")} className="flex flex-col items-center gap-2 cursor-pointer shrink-0" style={{ width: P ? 78 : 120 }}>
              <ProductImg p={pick(d, i)} className="rounded-full" style={{ width: P ? 64 : 96, height: P ? 64 : 96, border: `3px solid #fff`, boxShadow: `0 0 0 1px ${th.border}` }} />
              <span className="text-[12px] font-medium" style={{ color: th.text }}>
                {c}
              </span>
            </B>
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-12" : "px-16 mt-16"}>
        <SectionTitle d={d} th={th} title={t(d, "বেস্টসেলার", "Bestsellers")} sub={t(d, "সবাই যা কিনছে", "Loved by everyone")} />
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-5"}>
          {d.products.slice(0, 4).map((p) => (
            <SFCard key={p.id} d={d} a={a} th={th} p={p} ratio="1/1" />
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-12" : "px-16 mt-16"}>
        <div className={P ? "p-6 space-y-4" : "p-10 grid grid-cols-4 gap-6"} style={{ background: d.primary, borderRadius: 32, color: "#fff" }}>
          {[
            [Leaf, t(d, "প্রাকৃতিক উপাদান", "Clean ingredients")],
            [BadgeCheck, t(d, "অরিজিনাল প্রোডাক্ট", "Genuine products")],
            [Sparkles, t(d, "ডার্মাটোলজিস্ট টেস্টেড", "Derm tested")],
            [Truck, t(d, "দ্রুত ডেলিভারি", "Fast delivery")],
          ].map(([Ic, l], i) => {
            const Icon = Ic as typeof Leaf;
            return (
              <div key={i} className="flex items-center gap-3 text-[14px]">
                <span className="h-11 w-11 rounded-full bg-white/15 flex items-center justify-center">
                  <Icon size={18} />
                </span>
                {l as string}
              </div>
            );
          })}
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 3. WARM (home kitchen / food) ─────────────────────────── */
export function WarmHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  return (
    <div>
      <section className={P ? "px-3 pt-3" : "px-8 pt-5"}>
        <div className="relative overflow-hidden" style={{ borderRadius: 28, height: P ? 420 : 560 }}>
          {d.heroImg ? <img src={d.heroImg} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(40,20,8,.86) 0%, rgba(40,20,8,.55) 45%, rgba(40,20,8,0) 80%)" }} />
          <div className={P ? "absolute inset-0 p-6 flex flex-col justify-end" : "absolute inset-0 px-16 flex flex-col justify-center max-w-[640px]"}>
            <span className="inline-flex w-max items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full text-white" style={{ background: d.accent }}>
              <Flame size={13} /> {t(d, "আজ সকালে বানানো", "Baked this morning")}
            </span>
            <h1 className="mt-5" style={H(th, P ? 38 : 66, { color: "#FFF4E6" })}>
              {d.heroTitle}
            </h1>
            <p className="mt-4 text-[15px] text-white/80 max-w-md">{d.heroSubtitle}</p>
            <div className="mt-7 flex gap-3">
              <Btn d={d} th={th} color={d.accent} onClick={() => a.go("shop")}>
                {t(d, "মেনু দেখুন", "See the menu")} <ArrowRight size={16} />
              </Btn>
              {!P ? (
                <span className="inline-flex items-center gap-2 text-[13px] text-white/85">
                  <Clock size={16} /> {t(d, "সেম-ডে ডেলিভারি, ঢাকায়", "Same-day delivery in Dhaka")}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className={P ? "px-5 mt-12" : "px-16 mt-16 grid grid-cols-[1fr_1.3fr] gap-14"}>
        <div>
          <p className="text-[12px] tracking-[0.2em] uppercase" style={{ color: d.accent }}>
            {t(d, "আজকের মেনু", "Today’s menu")}
          </p>
          <h3 className="mt-2" style={H(th, P ? 30 : 46)}>
            {t(d, "ঘরে বানানো, ভালোবাসায় মোড়ানো", "Made at home, wrapped with love")}
          </h3>
          <p className="mt-4 text-[14px] leading-relaxed" style={{ color: th.muted }}>
            {d.tagline}
          </p>
          {!P ? (
            <div className="mt-8 group/card overflow-hidden" style={{ borderRadius: 22 }}>
              <ProductImg p={pick(d, 0)} style={{ aspectRatio: "4/3" }} />
            </div>
          ) : null}
        </div>
        <div className={P ? "mt-6" : ""}>
          {d.categories.slice(0, 2).map((cat, ci) => (
            <div key={cat} className="mb-8">
              <p className="text-[13px] font-bold mb-3 pb-2" style={{ color: th.text, borderBottom: `2px solid ${th.text}` }}>
                {cat}
              </p>
              {d.products.slice(ci * 2, ci * 2 + 3).map((p) => (
                <div key={p.id + cat} className="flex items-center gap-4 py-3 cursor-pointer" onClick={() => a.go("product", p.id)} style={{ borderBottom: `1px dashed ${th.border}` }}>
                  <ProductImg p={p} className="shrink-0" style={{ width: 56, height: 56, borderRadius: 14 }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <p className="text-[15px] font-semibold truncate" style={{ color: th.text }}>
                        {p.name}
                      </p>
                      <span className="flex-1 border-b border-dotted min-w-[20px]" style={{ borderColor: th.muted }} />
                      <p className="text-[15px] font-bold" style={{ color: d.accent }}>
                        {money(d, p.price)}
                      </p>
                    </div>
                    <p className="text-[12px] mt-0.5" style={{ color: th.muted }}>
                      ★ {p.rating.toFixed(1)} · {p.tag || p.category}
                    </p>
                  </div>
                  <B
                                        onClick={(e) => {
                      e.stopPropagation();
                      a.addToCart(p.id);
                    }}
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white cursor-pointer shrink-0"
                    style={{ background: d.primary }}
                  >
                    <Plus size={16} />
                  </B>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-6" : "px-16 mt-10"}>
        <div className={P ? "p-6" : "px-12 py-10 flex items-center justify-between"} style={{ background: d.primary, borderRadius: 24, color: "#fff" }}>
          <div>
            <p style={{ fontFamily: th.display, fontSize: P ? 26 : 36 }}>{t(d, "জন্মদিনের কেক অর্ডার নিচ্ছি", "Now taking birthday cake orders")}</p>
            <p className="text-[14px] text-white/75 mt-1">{t(d, "২৪ ঘণ্টা আগে অর্ডার করুন, নাম লিখে দেব ফ্রি।", "Order 24h ahead — free name on the cake.")}</p>
          </div>
          <div className={P ? "mt-5" : ""}>
            <Btn d={d} th={th} color={d.accent} onClick={() => a.go("shop")}>
              {t(d, "প্রি-অর্ডার করুন", "Pre-order")}
            </Btn>
          </div>
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 4. TECH (gadgets) ─────────────────────────── */
export function TechHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  const hero = pick(d, 0);
  const glow = d.accent;
  return (
    <div style={{ fontFamily: th.body }}>
      <section className={P ? "px-4 pt-6" : "px-10 pt-8"}>
        <div className={P ? "space-y-3" : "grid grid-cols-[1.5fr_1fr] grid-rows-2 gap-4 h-[560px]"}>
          <div className="row-span-2 relative overflow-hidden p-8 flex flex-col justify-between" style={{ background: `radial-gradient(circle at 75% 40%, ${glow}55, transparent 55%), ${th.surface}`, border: `1px solid ${th.border}`, borderRadius: 22, minHeight: P ? 380 : undefined }}>
            <div className="relative z-10">
              <span className="text-[11px] px-2.5 py-1 rounded-md" style={{ fontFamily: MONO, background: `${glow}22`, color: glow, border: `1px solid ${glow}55` }}>
                {t(d, "নতুন লঞ্চ", "NEW DROP")} · 2026
              </span>
              <h1 className="mt-5 max-w-[520px]" style={H(th, P ? 34 : 58, { color: "#fff" })}>
                {d.heroTitle}
              </h1>
              <p className="mt-4 text-[14px] max-w-sm" style={{ color: th.muted }}>
                {d.heroSubtitle}
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-4">
              <Btn d={d} th={th} color={glow} onClick={() => a.go("product", hero.id)}>
                {t(d, "এখনই কিনুন", "Buy now")} · {money(d, hero.price)}
              </Btn>
              {!P ? (
                <span className="text-[12px]" style={{ fontFamily: MONO, color: th.muted }}>
                  EMI 0% · {t(d, "অফিশিয়াল ওয়ারেন্টি", "Official warranty")}
                </span>
              ) : null}
            </div>
            {d.heroImg ? <img src={d.heroImg} alt="" className="absolute right-0 top-0 h-full w-[58%] object-cover pointer-events-none" style={{ maskImage: "linear-gradient(90deg, transparent 0%, #000 45%)", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 45%)", opacity: 0.9 }} /> : null}
          </div>
          {d.products.slice(1, 3).map((p, i) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card relative overflow-hidden p-6 flex items-center gap-5 cursor-pointer" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 22 }}>
              <div className="flex-1">
                <p className="text-[11px]" style={{ fontFamily: MONO, color: glow }}>
                  {i === 0 ? t(d, "ফ্ল্যাশ ডিল", "FLASH DEAL") : t(d, "বেস্টসেলার", "BESTSELLER")}
                </p>
                <p className="text-[19px] font-bold mt-2 text-white leading-tight">{p.name}</p>
                <p className="text-[14px] mt-3 font-bold" style={{ color: "#fff" }}>
                  {money(d, p.price)}{" "}
                  {p.oldPrice ? (
                    <span className="line-through text-[12px] font-normal" style={{ color: th.muted }}>
                      {money(d, p.oldPrice)}
                    </span>
                  ) : null}
                </p>
              </div>
              <ProductImg p={p} className="shrink-0" style={{ width: P ? 96 : 150, height: P ? 96 : 150, borderRadius: 16 }} />
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-5" : "px-10 mt-5"}>
        <div className={P ? "grid grid-cols-2 gap-2" : "grid grid-cols-4 gap-4"}>
          {[
            [ShieldCheck, t(d, "অফিশিয়াল ওয়ারেন্টি", "Official warranty")],
            [Truck, t(d, "২৪ ঘণ্টায় ঢাকায়", "24h in Dhaka")],
            [Zap, t(d, "০% ইএমআই", "0% EMI")],
            [Cpu, t(d, "১০০% অরিজিনাল", "100% genuine")],
          ].map(([Ic, l], i) => {
            const Icon = Ic as typeof Zap;
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-4 text-[13px] text-white" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 14 }}>
                <Icon size={17} style={{ color: glow }} /> {l as string}
              </div>
            );
          })}
        </div>
      </section>

      <section className={P ? "px-4 mt-12" : "px-10 mt-16"}>
        <div className="flex items-end justify-between mb-6">
          <h3 style={H(th, P ? 24 : 34, { color: "#fff" })}>{t(d, "ট্রেন্ডিং গ্যাজেট", "Trending gear")}</h3>
          <div className="flex gap-2">
            {d.categories.slice(0, P ? 2 : 4).map((c, i) => (
              <span key={c} className="text-[12px] px-3 py-1.5 rounded-lg" style={{ background: i === 0 ? glow : th.surface, color: i === 0 ? "#000" : th.muted, border: `1px solid ${i === 0 ? glow : th.border}`, fontWeight: 600 }}>
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-4"}>
          {d.products.slice(0, 4).map((p) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card p-3 cursor-pointer" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 16 }}>
              <ProductImg p={p} style={{ aspectRatio: "1/1", borderRadius: 12 }} />
              <p className="text-[13.5px] font-semibold text-white mt-3 line-clamp-1">{p.name}</p>
              <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: th.muted, fontFamily: MONO }}>
                <Star size={11} fill={glow} color={glow} /> {p.rating.toFixed(1)} · {p.category}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-[15px] font-bold text-white">{money(d, p.price)}</span>
                <B
                                    onClick={(e) => {
                    e.stopPropagation();
                    a.addToCart(p.id);
                  }}
                  className="h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{ background: glow, color: "#000" }}
                >
                  <Plus size={16} />
                </B>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-12" : "px-10 mt-16"}>
        <div className={P ? "p-6" : "px-12 py-10 flex items-center justify-between"} style={{ borderRadius: 22, background: `linear-gradient(110deg, ${glow}, ${d.primary === "#0F172A" ? "#7C3AED" : d.primary})` }}>
          <div>
            <p className="text-[11px] text-black/60" style={{ fontFamily: MONO }}>
              {t(d, "সীমিত সময়", "LIMITED TIME")}
            </p>
            <p className="text-black font-bold mt-1" style={{ fontSize: P ? 24 : 34, fontFamily: th.display }}>
              {t(d, "সব ইয়ারবাডসে ২০% পর্যন্ত ছাড়", "Up to 20% off all earbuds")}
            </p>
          </div>
          <div className={P ? "mt-4 flex gap-2" : "flex gap-2"} style={{ fontFamily: MONO }}>
            {["02", "14", "37"].map((n, i) => (
              <div key={i} className="bg-black text-white rounded-xl px-4 py-3 text-center">
                <p className="text-[22px] font-bold">{n}</p>
                <p className="text-[9px] text-white/60">{["HRS", "MIN", "SEC"][i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 5. LUXURY (jewellery, watches) ─────────────────────────── */
export function LuxuryHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  const gold = d.accent;
  return (
    <div>
      <section className="relative overflow-hidden" style={{ height: P ? 520 : 680 }}>
        {d.heroImg ? <img src={d.heroImg} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: "brightness(.72) contrast(1.05)" }} /> : null}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.75) 100%)" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <p className="text-[11px] tracking-[0.5em] uppercase" style={{ color: gold }}>
            {d.tagline}
          </p>
          <span className="block w-12 h-px my-6" style={{ background: gold }} />
          <h1 style={H(th, P ? 34 : 64, { color: "#F6EEDF", letterSpacing: "0.06em", maxWidth: 900 })}>{d.heroTitle}</h1>
          <p className="mt-6 text-[14px] max-w-md" style={{ color: "rgba(246,238,223,.7)" }}>
            {d.heroSubtitle}
          </p>
          <B onClick={() => a.go("shop")} className="mt-10 px-10 h-12 text-[11px] tracking-[0.35em] uppercase cursor-pointer" style={{ border: `1px solid ${gold}`, color: gold }}>
            {t(d, "কালেকশন দেখুন", "Discover")}
          </B>
        </div>
      </section>

      <section className={P ? "px-5 mt-14" : "px-16 mt-24"}>
        <div className="text-center mb-12">
          <p className="text-[11px] tracking-[0.45em] uppercase" style={{ color: gold }}>
            {t(d, "সিগনেচার", "Signature")}
          </p>
          <h3 className="mt-3" style={H(th, P ? 26 : 40)}>
            {t(d, "হাতে গড়া শিল্প", "Crafted to be kept")}
          </h3>
        </div>
        <div className={P ? "grid grid-cols-2 gap-x-3 gap-y-8" : "grid grid-cols-4 gap-8"}>
          {d.products.slice(0, 4).map((p) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card cursor-pointer text-center">
              <div className="p-3" style={{ border: `1px solid ${th.border}` }}>
                <ProductImg p={p} style={{ aspectRatio: "4/5" }} />
              </div>
              <p className="mt-5 text-[11px] tracking-[0.3em] uppercase" style={{ color: th.muted }}>
                {p.category}
              </p>
              <p className="mt-2 text-[17px]" style={{ fontFamily: th.display, color: th.text }}>
                {p.name}
              </p>
              <p className="mt-2 text-[13px]" style={{ color: gold }}>
                {money(d, p.price)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "mt-16" : "mt-28 grid grid-cols-2"} style={{ borderTop: `1px solid ${th.border}`, borderBottom: `1px solid ${th.border}` }}>
        <div className="group/card overflow-hidden" style={{ minHeight: P ? 300 : 520 }}>
          <ProductImg p={pick(d, 1)} className="h-full w-full" style={{ minHeight: P ? 300 : 520 }} />
        </div>
        <div className={P ? "px-6 py-12 text-center" : "px-20 flex flex-col justify-center"}>
          <p className="text-[11px] tracking-[0.45em] uppercase" style={{ color: gold }}>
            {t(d, "আমাদের প্রতিশ্রুতি", "Our promise")}
          </p>
          <h3 className="mt-4" style={H(th, P ? 26 : 42, { lineHeight: 1.15 })}>
            {t(d, "প্রতিটি পিস হলমার্ক সার্টিফায়েড, আজীবন পলিশ ফ্রি", "Every piece certified, lifetime polishing on us")}
          </h3>
          <p className="mt-6 text-[14px] leading-relaxed" style={{ color: th.muted }}>
            {d.aboutText || d.tagline}
          </p>
          <div className={P ? "mt-8 flex justify-center gap-8" : "mt-10 flex gap-12"}>
            {[
              [num(d, 12), t(d, "বছরের অভিজ্ঞতা", "years of craft")],
              [num(d, 8) + "k", t(d, "সন্তুষ্ট ক্রেতা", "patrons")],
            ].map(([n, l], i) => (
              <div key={i}>
                <p style={{ fontFamily: th.display, fontSize: 40, color: gold }}>{n}</p>
                <p className="text-[11px] tracking-[0.2em] uppercase" style={{ color: th.muted }}>
                  {l}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 6. PLAYFUL (kids, books) ─────────────────────────── */
export function PlayfulHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  const colors = ["#FFD84D", "#FF8FB1", "#7CD4FF", "#9BE7A0"];
  return (
    <div>
      <section className={P ? "px-4 pt-6" : "px-8 pt-8"}>
        <div className={P ? "relative overflow-hidden p-6 pb-0" : "relative overflow-hidden grid grid-cols-2 items-center px-16 py-12"} style={{ background: d.primary, borderRadius: 40 }}>
          <span className="absolute -top-10 -left-10 h-40 w-40 rounded-full" style={{ background: colors[0], opacity: 0.9 }} />
          <span className="absolute bottom-10 left-1/2 h-16 w-16 rounded-full" style={{ background: colors[1] }} />
          <span className="absolute top-12 right-12 h-6 w-6 rotate-45" style={{ background: colors[2] }} />
          <div className="relative">
            <span className="inline-block text-[13px] font-bold px-4 py-1.5 rounded-full -rotate-2" style={{ background: "#fff", color: d.primary }}>
              {d.tagline}
            </span>
            <h1 className="mt-5" style={H(th, P ? 36 : 62, { color: "#fff", lineHeight: 1.08 })}>
              {d.heroTitle}
            </h1>
            <p className="mt-4 text-[15px] text-white/85 max-w-md">{d.heroSubtitle}</p>
            <div className="mt-7">
              <B onClick={() => a.go("shop")} className="h-13 px-7 py-3.5 rounded-full text-[15px] font-extrabold cursor-pointer shadow-[0_6px_0_rgba(0,0,0,.18)] active:translate-y-1 active:shadow-none transition" style={{ background: colors[0], color: "#2b2100" }}>
                {t(d, "চলো কেনাকাটা করি!", "Let’s go shopping!")} →
              </B>
            </div>
          </div>
          <div className={P ? "relative h-[250px] mt-6" : "relative h-[400px]"}>
            <div className="absolute inset-4 overflow-hidden" style={{ borderRadius: "46% 54% 42% 58% / 52% 44% 56% 48%", border: "8px solid #fff" }}>
              {d.heroImg ? <img src={d.heroImg} alt="" className="h-full w-full object-cover" /> : null}
            </div>
            <span className="absolute top-2 right-6 rounded-2xl px-3 py-2 bg-white text-[12px] font-extrabold rotate-6 shadow-lg" style={{ color: d.primary }}>
              {t(d, "নিরাপদ খেলনা ✓", "Safe & tested ✓")}
            </span>
          </div>
        </div>
      </section>

      <section className={P ? "px-4 mt-8" : "px-16 mt-12"}>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-5"}>
          {d.categories.slice(0, 4).map((c, i) => (
            <B key={c} onClick={() => a.go("shop")} className="flex items-center gap-3 p-4 cursor-pointer text-left transition-transform hover:-translate-y-1" style={{ background: colors[i % 4], borderRadius: 26 }}>
              <ProductImg p={pick(d, i)} className="shrink-0 rounded-2xl" style={{ width: P ? 44 : 60, height: P ? 44 : 60, border: "3px solid #fff" }} />
              <span className="text-[15px] font-extrabold" style={{ color: "#1F2547" }}>
                {c}
              </span>
            </B>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-12" : "px-16 mt-16"}>
        <h3 className="mb-6" style={H(th, P ? 26 : 38)}>
          {t(d, "সবার প্রিয় 🎈", "Everyone’s favourites 🎈")}
        </h3>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-5"}>
          {d.products.slice(0, 4).map((p, i) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card p-3 cursor-pointer bg-white" style={{ borderRadius: 28, border: `3px solid ${colors[i % 4]}` }}>
              <ProductImg p={p} style={{ aspectRatio: "1/1", borderRadius: 20 }} />
              <p className="text-[14px] font-extrabold mt-3 line-clamp-1" style={{ color: th.text }}>
                {p.name}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[15px] font-extrabold" style={{ color: d.primary }}>
                  {money(d, p.price)}
                </span>
                <B
                                    onClick={(e) => {
                    e.stopPropagation();
                    a.addToCart(p.id);
                  }}
                  className="h-9 w-9 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ background: colors[i % 4], color: "#1F2547" }}
                >
                  <Plus size={18} strokeWidth={3} />
                </B>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-12" : "px-16 mt-16"}>
        <div className={P ? "p-6 text-center" : "p-10 flex items-center justify-between"} style={{ background: "#fff", border: `3px dashed ${d.primary}`, borderRadius: 32 }}>
          <div>
            <p style={H(th, P ? 22 : 30)}>{t(d, "প্রথম অর্ডারে ১০% ছাড় 🎁", "10% off your first order 🎁")}</p>
            <p className="text-[14px] mt-1" style={{ color: th.muted }}>
              {t(d, "কোড ব্যবহার করুন:", "Use code:")} <b style={{ color: d.primary }}>HELLO10</b>
            </p>
          </div>
          <div className={P ? "mt-4" : ""}>
            <Btn d={d} th={th} onClick={() => a.go("shop")}>
              {t(d, "কোড কপি করুন", "Copy code")}
            </Btn>
          </div>
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 7. ORGANIC (grocery) ─────────────────────────── */
function QtyAdd({ d, a, id, th }: { d: SFData; a: SFActions; id: string; th: SFTheme }) {
  return (
    <div className="flex items-center justify-between h-9 px-1" style={{ background: `${d.primary}12`, borderRadius: th.btnRadius }}>
      <span className="h-7 w-7 flex items-center justify-center" style={{ color: d.primary }}>
        <Minus size={14} />
      </span>
      <span className="text-[13px] font-bold" style={{ color: d.primary }}>
        {t(d, "যোগ করুন", "Add")}
      </span>
      <B onClick={(e) => { e.stopPropagation(); a.addToCart(id); }} className="h-7 w-7 flex items-center justify-center text-white cursor-pointer" style={{ background: d.primary, borderRadius: 8 }}>
        <Plus size={14} />
      </B>
    </div>
  );
}

export function OrganicHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  return (
    <div>
      <section className={P ? "px-4 pt-4" : "px-10 pt-6"}>
        <div className={P ? "space-y-3" : "grid grid-cols-[2fr_1fr] gap-4"}>
          <div className="relative overflow-hidden" style={{ borderRadius: 18, height: P ? 300 : 380, background: "#E7EFDF" }}>
            {d.heroImg ? <img src={d.heroImg} alt="" className="absolute right-0 top-0 h-full w-[58%] object-cover" style={{ maskImage: "linear-gradient(90deg, transparent, #000 30%)" }} /> : null}
            <div className={P ? "relative p-6 max-w-[70%]" : "relative p-12 max-w-[55%]"}>
              <span className="text-[12px] font-bold px-2.5 py-1 rounded-md text-white" style={{ background: d.accent }}>
                {t(d, "১৫% ছাড়", "15% OFF")}
              </span>
              <h1 className="mt-4" style={H(th, P ? 26 : 44, { lineHeight: 1.12 })}>
                {d.heroTitle}
              </h1>
              <p className="mt-3 text-[14px]" style={{ color: th.muted }}>
                {d.heroSubtitle}
              </p>
              <div className="mt-6">
                <Btn d={d} th={th} onClick={() => a.go("shop")}>
                  {t(d, "বাজার করুন", "Shop now")} <ArrowRight size={16} />
                </Btn>
              </div>
            </div>
          </div>
          {!P ? (
            <div className="grid grid-rows-2 gap-4">
              {[0, 1].map((i) => {
                const p = pick(d, i + 1);
                return (
                  <div key={i} onClick={() => a.go("product", p.id)} className="group/card relative overflow-hidden p-6 cursor-pointer" style={{ borderRadius: 18, background: i === 0 ? "#FFF1D6" : "#E3F1F7" }}>
                    <p className="text-[12px] font-bold" style={{ color: d.accent }}>
                      {i === 0 ? t(d, "খাঁটি ও তাজা", "Pure & fresh") : t(d, "ফ্রি ডেলিভারি", "Free delivery")}
                    </p>
                    <p className="text-[18px] font-bold mt-1 max-w-[55%] leading-tight" style={{ color: th.text }}>
                      {p.name}
                    </p>
                    <p className="text-[14px] font-bold mt-3" style={{ color: d.primary }}>
                      {money(d, p.price)}
                    </p>
                    <ProductImg p={p} className="absolute right-4 bottom-4 rounded-2xl" style={{ width: 120, height: 120 }} />
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      <section className={P ? "px-4 mt-8" : "px-10 mt-10"}>
        <h3 className="text-[18px] font-bold mb-4" style={{ color: th.text }}>
          {t(d, "ক্যাটাগরি", "Shop by category")}
        </h3>
        <div className={P ? "grid grid-cols-4 gap-2" : "grid grid-cols-8 gap-3"}>
          {[...d.categories, ...d.categories].slice(0, P ? 4 : 8).map((c, i) => (
            <B key={i} onClick={() => a.go("shop")} className="flex flex-col items-center gap-2 p-3 cursor-pointer" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 14 }}>
              <ProductImg p={pick(d, i)} className="rounded-xl" style={{ width: P ? 42 : 56, height: P ? 42 : 56 }} />
              <span className="text-[11.5px] font-semibold text-center leading-tight" style={{ color: th.text }}>
                {c}
              </span>
            </B>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-10" : "px-10 mt-12"}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[18px] font-bold flex items-center gap-2" style={{ color: th.text }}>
            <Flame size={18} style={{ color: d.accent }} /> {t(d, "আজকের সেরা দাম", "Today’s best prices")}
          </h3>
          <span className="text-[13px] font-semibold" style={{ color: d.primary }}>
            {t(d, "সব দেখুন →", "See all →")}
          </span>
        </div>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-5 gap-4"}>
          {[...d.products, d.products[0]].slice(0, P ? 4 : 5).map((p, i) => (
            <div key={i} onClick={() => a.go("product", p.id)} className="group/card p-3 cursor-pointer flex flex-col" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 14 }}>
              <div className="relative">
                <ProductImg p={p} style={{ aspectRatio: "1/1", borderRadius: 10 }} />
                {p.oldPrice ? (
                  <span className="absolute top-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded text-white" style={{ background: d.accent }}>
                    -{num(d, Math.round((1 - p.price / p.oldPrice) * 100))}%
                  </span>
                ) : null}
              </div>
              <p className="text-[13px] font-semibold mt-2.5 line-clamp-2 leading-snug min-h-[36px]" style={{ color: th.text }}>
                {p.name}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: th.muted }}>
                {t(d, "৫০০ গ্রাম", "500 g")}
              </p>
              <p className="text-[15px] font-bold mt-1.5 mb-2.5" style={{ color: th.text }}>
                {money(d, p.price)}
              </p>
              <QtyAdd d={d} a={a} id={p.id} th={th} />
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-10" : "px-10 mt-12"}>
        <div className={P ? "grid grid-cols-1 gap-2" : "grid grid-cols-3 gap-4"}>
          {[
            [Truck, t(d, "১ ঘণ্টায় ডেলিভারি", "1-hour delivery"), t(d, "ঢাকার নির্দিষ্ট এলাকায়", "in selected Dhaka areas")],
            [Leaf, t(d, "সরাসরি খামার থেকে", "Straight from farms"), t(d, "কোনো কেমিক্যাল নেই", "No chemicals added")],
            [RotateCcw, t(d, "সহজ রিটার্ন", "Easy returns"), t(d, "পছন্দ না হলে ফেরত", "Not happy? Return it")],
          ].map(([Ic, a1, b1], i) => {
            const Icon = Ic as typeof Truck;
            return (
              <div key={i} className="flex items-center gap-3 p-4" style={{ background: `${d.primary}0D`, borderRadius: 14 }}>
                <span className="h-11 w-11 rounded-xl flex items-center justify-center text-white" style={{ background: d.primary }}>
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-[14px] font-bold" style={{ color: th.text }}>
                    {a1 as string}
                  </p>
                  <p className="text-[12px]" style={{ color: th.muted }}>
                    {b1 as string}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 8. CURATED (gifts) ─────────────────────────── */
export function CuratedHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  return (
    <div>
      <section className={P ? "px-5 pt-8 text-center" : "px-16 pt-14 text-center"}>
        <p className="text-[12px] tracking-[0.3em] uppercase" style={{ color: d.accent }}>
          {d.tagline}
        </p>
        <h1 className="mt-4 mx-auto max-w-4xl" style={H(th, P ? 40 : 80, { lineHeight: 1 })}>
          {d.heroTitle}
        </h1>
        <p className="mt-5 mx-auto max-w-xl text-[15px]" style={{ color: th.muted }}>
          {d.heroSubtitle}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Btn d={d} th={th} onClick={() => a.go("shop")}>
            <Gift size={16} /> {t(d, "উপহার খুঁজুন", "Find a gift")}
          </Btn>
        </div>
        <div className={P ? "mt-10 grid grid-cols-3 gap-2 items-end" : "mt-14 grid grid-cols-5 gap-4 items-end"}>
          {(P ? [1, 0, 2] : [2, 1, 0, 3, 1]).map((idx, i, arr) => {
            const mid = Math.floor(arr.length / 2);
            const h = (P ? [200, 260, 200] : [220, 290, 360, 290, 220])[i];
            return (
              <div key={i} className="group/card overflow-hidden relative" style={{ height: h, borderRadius: 24, transform: i === mid ? "none" : `rotate(${i < mid ? -2 : 2}deg)` }}>
                {i === mid && d.heroImg ? <img src={d.heroImg} alt="" className="h-full w-full object-cover" /> : <ProductImg p={pick(d, idx)} className="h-full w-full" />}
              </div>
            );
          })}
        </div>
      </section>

      <section className={P ? "px-5 mt-14" : "px-16 mt-20"}>
        <SectionTitle d={d} th={th} title={t(d, "কাকে উপহার দিচ্ছেন?", "Who’s it for?")} align="center" />
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-5"}>
          {[t(d, "তার জন্য", "For her"), t(d, "তার জন্য (ছেলে)", "For him"), t(d, "জন্মদিন", "Birthdays"), t(d, "বিয়ে ও এনগেজমেন্ট", "Weddings")].map((label, i) => (
            <B key={label} onClick={() => a.go("shop")} className="group/card relative overflow-hidden cursor-pointer" style={{ aspectRatio: "1/1", borderRadius: 24 }}>
              <ProductImg p={pick(d, i)} className="absolute inset-0" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${d.primary}DD, transparent 60%)` }} />
              <span className="absolute bottom-5 inset-x-0 text-center text-white" style={{ fontFamily: th.display, fontSize: P ? 20 : 26 }}>
                {label}
              </span>
            </B>
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-14" : "px-16 mt-20"}>
        <SectionTitle d={d} th={th} title={t(d, "হাতে বাছাই করা উপহার", "Hand-picked gifts")} sub={t(d, "এই মাসের", "This month")} />
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-5"}>
          {d.products.slice(0, 4).map((p) => (
            <SFCard key={p.id} d={d} a={a} th={th} p={p} ratio="1/1" />
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-14" : "px-16 mt-20"}>
        <div className={P ? "p-7 text-center" : "p-14 grid grid-cols-[1.2fr_1fr] gap-10 items-center"} style={{ background: d.primary, borderRadius: 32, color: "#fff" }}>
          <div>
            <p style={{ fontFamily: th.display, fontSize: P ? 28 : 44, lineHeight: 1.1 }}>{t(d, "নিজের মতো করে সাজান গিফট বক্স", "Build your own gift box")}</p>
            <p className="mt-3 text-[14px] text-white/75">{t(d, "পছন্দের জিনিস বেছে নিন, আমরা সুন্দর করে র‍্যাপ করে হাতে লেখা কার্ডসহ পাঠাব।", "Pick the items, we wrap them beautifully with a handwritten note.")}</p>
          </div>
          <div className={P ? "mt-6 flex justify-center gap-3" : "flex gap-3 justify-end"}>
            {["①", "②", "③"].map((s, i) => (
              <div key={s} className="rounded-2xl bg-white/10 px-4 py-4 text-center w-28">
                <p className="text-[22px]">{s}</p>
                <p className="text-[12px] text-white/80 mt-1">{[t(d, "বাছাই", "Choose"), t(d, "র‍্যাপ", "Wrap"), t(d, "ডেলিভারি", "Deliver")][i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 9. STREET (footwear & bags) ─────────────────────────── */
export function StreetHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  const hero = pick(d, 0);
  return (
    <div>
      <section className="relative overflow-hidden" style={{ background: "#0B0B0B", color: "#fff" }}>
        <div className={P ? "px-5 pt-8 pb-10" : "px-10 pt-10 pb-16 grid grid-cols-[1.2fr_1fr] items-end gap-6"}>
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase" style={{ color: d.accent }}>
              {t(d, "ড্রপ ০৭ · এখন লাইভ", "Drop 07 · Live now")}
            </p>
            <h1 className="mt-4" style={H(th, P ? 52 : 120, { color: "#fff", lineHeight: 0.88, letterSpacing: "-0.03em" })}>
              {d.heroTitle}
            </h1>
          </div>
          <div className={P ? "mt-6" : ""}>
            <p className="text-[14px] text-white/70 max-w-sm">{d.heroSubtitle}</p>
            <div className="mt-6 flex gap-3">
              <Btn d={d} th={th} color={d.accent} onClick={() => a.go("shop")}>
                {t(d, "এখনই কিনুন", "Shop drop")} <ArrowRight size={16} />
              </Btn>
            </div>
          </div>
        </div>
        <div className={P ? "grid grid-cols-2 gap-1" : "grid grid-cols-4 gap-1"}>
          {d.products.slice(0, 4).map((p, i) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card relative cursor-pointer overflow-hidden" style={{ aspectRatio: "1/1.1" }}>
              {i === 0 && d.heroImg ? <img src={d.heroImg} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <ProductImg p={p} className="absolute inset-0" />}
              <div className="absolute inset-x-0 bottom-0 p-4 flex justify-between items-end" style={{ background: "linear-gradient(to top, rgba(0,0,0,.7), transparent)" }}>
                <span className="text-[13px] font-bold uppercase tracking-wide">{p.name}</span>
                <span className="text-[13px] font-bold" style={{ color: d.accent }}>
                  {money(d, p.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="overflow-hidden py-3" style={{ background: d.accent }}>
        <div className="flex gap-10 whitespace-nowrap w-max animate-[formaMarquee_20s_linear_infinite] text-[15px] font-bold uppercase tracking-[0.12em] text-black" style={{ fontFamily: th.display }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i}>
              {t(d, "ফ্রি সাইজ এক্সচেঞ্জ", "Free size exchange")} ✕ {t(d, "ক্যাশ অন ডেলিভারি", "Cash on delivery")} ✕
            </span>
          ))}
        </div>
      </div>

      <section className={P ? "px-5 mt-12" : "px-10 mt-16"}>
        <div className="flex items-end justify-between mb-6">
          <h3 style={H(th, P ? 30 : 56, { lineHeight: 0.9 })}>{t(d, "নতুন এসেছে", "New in")}</h3>
          <div className="flex gap-2">
            {d.categories.slice(0, 3).map((c, i) => (
              <span key={c} className="text-[12px] font-bold uppercase px-3 py-2" style={{ background: i === 0 ? "#0B0B0B" : "transparent", color: i === 0 ? "#fff" : th.text, border: "1.5px solid #0B0B0B" }}>
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-4"}>
          {[...d.products].reverse().map((p) => (
            <SFCard key={p.id} d={d} a={a} th={th} p={p} ratio="1/1" />
          ))}
        </div>
      </section>

      <section className={P ? "px-5 mt-12" : "px-10 mt-16 grid grid-cols-2 gap-4"}>
        <div className="p-10 flex flex-col justify-between" style={{ background: "#0B0B0B", color: "#fff", minHeight: 300, borderRadius: th.radius }}>
          <p style={H(th, P ? 34 : 54, { color: "#fff", lineHeight: 0.92 })}>{t(d, "সাইজ নিয়ে টেনশন নেই", "Size? Sorted.")}</p>
          <p className="text-[14px] text-white/70 max-w-sm mt-6">{t(d, "ভুল সাইজ হলে ডেলিভারি ম্যানই নিয়ে যাবে, নতুন সাইজ পৌঁছে যাবে পরের দিন।", "Wrong size? Our rider swaps it on the spot, new pair arrives next day.")}</p>
        </div>
        {!P ? (
          <div onClick={() => a.go("product", hero.id)} className="group/card relative overflow-hidden cursor-pointer" style={{ minHeight: 300, borderRadius: th.radius }}>
            <ProductImg p={pick(d, 1)} className="absolute inset-0" />
            <span className="absolute top-5 left-5 bg-white px-3 py-1.5 text-[12px] font-bold uppercase">{t(d, "লুকবুক", "Lookbook")} ’26</span>
          </div>
        ) : null}
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

/* ─────────────────────────── 10. CLINIC (pharmacy & wellness) ─────────────────────────── */
export function ClinicHome({ d, a, th }: HomeProps) {
  const P = d.isPhone;
  return (
    <div>
      <section className={P ? "px-4 pt-5" : "px-10 pt-8"}>
        <div className={P ? "p-6 overflow-hidden relative" : "grid grid-cols-[1.3fr_1fr] items-center px-14 py-12 overflow-hidden relative"} style={{ background: `linear-gradient(120deg, ${d.primary}, ${d.accent})`, borderRadius: 24, color: "#fff" }}>
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full bg-white/15">
              <ShieldCheck size={13} /> {t(d, "লাইসেন্সপ্রাপ্ত ফার্মেসি", "Licensed pharmacy")}
            </span>
            <h1 className="mt-5" style={H(th, P ? 30 : 50, { color: "#fff", lineHeight: 1.1 })}>
              {d.heroTitle}
            </h1>
            <p className="mt-3 text-[15px] text-white/85 max-w-lg">{d.heroSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <B onClick={() => a.go("shop")} className="h-12 px-6 rounded-xl bg-white text-[14px] font-bold cursor-pointer" style={{ color: d.primary }}>
                {t(d, "প্রেসক্রিপশন আপলোড করুন", "Upload prescription")}
              </B>
              <B onClick={() => a.go("shop")} className="h-12 px-6 rounded-xl border border-white/40 text-[14px] font-bold cursor-pointer text-white">
                {t(d, "ওষুধ খুঁজুন", "Browse medicines")}
              </B>
            </div>
          </div>
          {!P ? (
            <div className="relative h-[300px]">
              <div className="absolute inset-0 rounded-3xl overflow-hidden bg-white/10 border border-white/20">
                {d.heroImg ? <img src={d.heroImg} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <div className="absolute -left-8 bottom-8 bg-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3" style={{ color: th.text }}>
                <span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${d.accent}22`, color: d.accent }}>
                  <Stethoscope size={18} />
                </span>
                <div className="text-[12px]">
                  <p className="font-bold">{t(d, "ফার্মাসিস্টের পরামর্শ", "Talk to a pharmacist")}</p>
                  <p style={{ color: th.muted }}>{t(d, "ফ্রি · ২৪/৭", "Free · 24/7")}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className={P ? "px-4 mt-8" : "px-10 mt-10"}>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-4"}>
          {d.categories.slice(0, 4).map((c, i) => {
            const Icons = [Pill, Leaf, Sparkles, ShieldCheck];
            const Icon = Icons[i % 4];
            return (
              <B key={c} onClick={() => a.go("shop")} className="flex items-center gap-3 p-4 cursor-pointer text-left" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 16 }}>
                <span className="h-12 w-12 rounded-xl flex items-center justify-center" style={{ background: `${d.accent}18`, color: d.primary }}>
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-[14px] font-bold" style={{ color: th.text }}>
                    {c}
                  </p>
                  <p className="text-[11px]" style={{ color: th.muted }}>
                    {num(d, 120 + i * 37)}+ {t(d, "পণ্য", "items")}
                  </p>
                </div>
              </B>
            );
          })}
        </div>
      </section>

      <section className={P ? "px-4 mt-10" : "px-10 mt-12"}>
        <div className="flex items-end justify-between mb-5">
          <h3 style={H(th, P ? 22 : 28)}>{t(d, "প্রয়োজনীয় পণ্য", "Health essentials")}</h3>
          <span className="text-[13px] font-semibold" style={{ color: d.primary }}>
            {t(d, "সব দেখুন →", "View all →")}
          </span>
        </div>
        <div className={P ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-4"}>
          {d.products.slice(0, 4).map((p) => (
            <div key={p.id} onClick={() => a.go("product", p.id)} className="group/card p-3 cursor-pointer" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 16 }}>
              <ProductImg p={p} style={{ aspectRatio: "4/3", borderRadius: 12 }} />
              <p className="text-[11px] mt-3 font-semibold" style={{ color: d.accent }}>
                {p.category}
              </p>
              <p className="text-[14px] font-bold mt-0.5 line-clamp-1" style={{ color: th.text }}>
                {p.name}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-[15px] font-extrabold" style={{ color: th.text }}>
                  {money(d, p.price)}
                </span>
                <B onClick={(e) => { e.stopPropagation(); a.addToCart(p.id); }} className="h-8 px-3 rounded-lg text-[12px] font-bold text-white cursor-pointer" style={{ background: d.primary }}>
                  {t(d, "কার্টে নিন", "Add")}
                </B>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={P ? "px-4 mt-10" : "px-10 mt-12"}>
        <div className={P ? "grid grid-cols-1 gap-3" : "grid grid-cols-3 gap-4"}>
          {[
            [BadgeCheck, t(d, "১০০% আসল ওষুধ", "100% genuine medicine"), t(d, "সরাসরি কোম্পানি থেকে", "Sourced from manufacturers")],
            [Clock, t(d, "২ ঘণ্টায় ডেলিভারি", "2-hour delivery"), t(d, "ঢাকা শহরের ভেতরে", "Inside Dhaka city")],
            [Stethoscope, t(d, "ফ্রি পরামর্শ", "Free consultation"), t(d, "অভিজ্ঞ ফার্মাসিস্ট", "Experienced pharmacists")],
          ].map(([Ic, x, y], i) => {
            const Icon = Ic as typeof Clock;
            return (
              <div key={i} className="flex items-center gap-4 p-5" style={{ background: th.surface, border: `1px solid ${th.border}`, borderRadius: 16 }}>
                <Icon size={24} style={{ color: d.accent }} />
                <div>
                  <p className="text-[14px] font-bold" style={{ color: th.text }}>
                    {x as string}
                  </p>
                  <p className="text-[12px]" style={{ color: th.muted }}>
                    {y as string}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <Extras d={d} th={th} />
    </div>
  );
}

export const HOMES: Record<SFData["layout"], (p: HomeProps) => React.ReactElement> = {
  editorial: EditorialHome,
  botanical: BotanicalHome,
  warm: WarmHome,
  tech: TechHome,
  luxury: LuxuryHome,
  playful: PlayfulHome,
  organic: OrganicHome,
  curated: CuratedHome,
  street: StreetHome,
  clinic: ClinicHome,
};

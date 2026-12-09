"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Reveal } from "@/components/ui";
import { formatPrice } from "@/i18n/format";

/**
 * "1-minute store builders" vs Forma: monthly rent vs owning the whole website.
 * Competitors are never named; the monthly figure is an explicit example.
 */
export function OwnershipCompare({ proPrice = 6000 }: { proPrice?: number }) {
  const { locale } = useLanguage();
  const bn = locale === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const fp = (n: number) => formatPrice(n, locale);
  const exampleMonthly = 1000;
  const threeYears = exampleMonthly * 36;

  const rows: Array<[string, string, string]> = [
    [L("খরচ", "Cost"), L("প্রতি মাসে ফি, যতদিন দোকান চালাবেন ততদিন", "A fee every month, for as long as you sell"), L("একবার পেমেন্ট, তারপর কোনো মাসিক ফি নেই", "Pay once. No monthly fee, ever")],
    [L("মালিকানা", "Ownership"), L("সাইট তাদের সার্ভারে, ফি বন্ধ করলেই দোকান বন্ধ", "The site lives on their servers; stop paying and it goes offline"), L("পুরো ওয়েবসাইট, কোড আর ক্রেতার ডেটা আপনার নামে", "The whole website, its code and your customer data are yours")],
    [L("ঠিকানা", "Address"), L("তাদের ব্র্যান্ডের সাবডোমেইন (yourshop.theirsite.com)", "A subdomain under their brand (yourshop.theirsite.com)"), L("আপনার নিজের ডোমেইন, আপনার ব্র্যান্ড", "Your own domain, your own brand")],
    [L("ডিজাইন", "Design"), L("হাজারো দোকানের সাথে একই থিম", "The same theme as thousands of other shops"), L("আপনার ব্যবসার জন্য সাজানো আলাদা ডিজাইন", "A design shaped around your business")],
    [L("সেটআপ", "Setup"), L("পণ্য তোলা, সেটিং, পেমেন্ট সব নিজেকেই করতে হয়", "Products, settings and payments are all on you"), L("আমরা সাজিয়ে, পণ্য তুলে, চালু করে আপনার হাতে দিই", "We set it up, upload products and hand it over live")],
    [L("ভবিষ্যৎ", "Later on"), L("দাম বাড়ালে বা নিয়ম বদলালে কিছু করার থাকে না", "Price rises or rule changes leave you no choice"), L("যেকোনো হোস্টিংয়ে নিয়ে যেতে পারবেন, কেউ আটকাতে পারবে না", "Move it to any host — nobody can lock you in")],
  ];

  return (
    <section className="bg-[#FAFAF7] py-20 sm:py-28 border-t border-[#E7E6E1]">
      <div className="f-container">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <span className="f-eyebrow justify-center">{L("ভাড়া না, মালিকানা", "Own it, don’t rent it")}</span>
            <h2 className="f-display mt-4 text-[32px] sm:text-[48px] text-[#121829]">
              {L("“১ মিনিটে স্টোর” শুনতে সহজ, ", "“A store in 1 minute” sounds easy, ")}
              <span className="f-serif-accent text-[#FF7A30]">{L("কিন্তু দোকানটা কার?", "but whose shop is it?")}</span>
            </h2>
            <p className="mt-4 text-[16px] text-slate-600 leading-relaxed">
              {L(
                "মাসিক ফি-র স্টোর বিল্ডারে আপনি আসলে জায়গা ভাড়া নেন। Forma-তে একবার পেমেন্ট করে পুরো ওয়েবসাইটটাই আপনার হয়ে যায়।",
                "With monthly store builders you’re renting space. With Forma you pay once and the whole website becomes yours."
              )}
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="mt-12 max-w-5xl mx-auto overflow-hidden rounded-[28px] border border-[#E7E6E1] bg-white">
            <div className="grid grid-cols-2 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,1fr)] text-[13px] sm:text-[14px] font-bold">
              <div className="hidden sm:block p-4 sm:p-5" />
              <div className="p-4 sm:p-5 text-slate-500 border-l border-[#EFEEEA]">{L("মাসিক ফি-র স্টোর বিল্ডার", "Monthly store builders")}</div>
              <div className="p-4 sm:p-5 bg-[#121829] text-white flex items-center gap-2">
                <img src="/brand/forma-logo-mark.png?v=2" alt="" className="h-6 w-6 rounded-md" width={24} height={24} /> Forma
              </div>
            </div>
            {rows.map(([k, them, us]) => (
              <div key={k} className="grid grid-cols-2 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,1fr)] border-t border-[#EFEEEA] text-[13.5px] sm:text-[15px]">
                <div className="col-span-2 sm:col-span-1 px-4 pt-4 pb-1 sm:p-5 font-bold text-[#121829] bg-[#FAFAF7] sm:bg-transparent">{k}</div>
                <div className="p-4 sm:p-5 text-slate-500 sm:border-l border-[#EFEEEA] flex gap-2.5">
                  <X className="h-4 w-4 mt-1 shrink-0 text-slate-400" strokeWidth={3} />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{them}</span>
                </div>
                <div className="p-4 sm:p-5 bg-[#121829] text-white flex gap-2.5">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#FF7A30]" strokeWidth={3} />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{us}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={120}>
          <div className="mt-8 max-w-5xl mx-auto grid sm:grid-cols-[1fr_auto] gap-5 items-center rounded-[24px] bg-white border border-[#E7E6E1] p-6 sm:p-7">
            <p className="text-[15px] sm:text-[16px] text-slate-700 leading-relaxed">
              {L(
                `হিসাবটা দেখুন: মাসে ${fp(exampleMonthly)} ফি হলে ৩ বছরে খরচ ${fp(threeYears)}, তবুও দোকানটা আপনার না। Forma Pro-তে এককালীন ${fp(proPrice)}, ডোমেইনসহ পুরো ওয়েবসাইট চিরদিনের জন্য আপনার।`,
                `Do the maths: at ${fp(exampleMonthly)} a month you pay ${fp(threeYears)} in 3 years and still don’t own the shop. Forma Pro is ${fp(proPrice)} once, domain included, and the website is yours for good.`
              )}
              <span className="block mt-1 text-[12.5px] text-slate-400">{L("* মাসিক ফি-টা শুধু উদাহরণ।", "* The monthly figure is only an example.")}</span>
            </p>
            <Link href="/templates" className="f-btn f-btn-primary">
              {L("নিজের ওয়েবসাইট নিন", "Own your website")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

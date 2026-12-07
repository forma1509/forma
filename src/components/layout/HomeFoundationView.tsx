"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Palette, ShoppingBag, Smartphone } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card, PriceTag } from "@/components/ui";

export function HomeFoundationView() {
  const { locale, dict } = useLanguage();
  const icons = [Palette, ShoppingBag, Smartphone];

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="orange">{dict.hero.badge}</Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#121829] leading-[1.15]">
              {dict.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-[#5A6175] leading-relaxed max-w-2xl">
              {dict.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href="/templates"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8590C] px-6 py-3 text-base font-semibold text-white hover:bg-[#cf4e08] shadow-sm transition-colors"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                href="/#how-it-works"
                className="min-h-[48px] inline-flex items-center justify-center rounded-2xl border border-[#d6d3cb] bg-white px-6 py-3 text-base font-semibold text-[#121829] hover:bg-[#F5F3F0] transition-colors"
              >
                {dict.hero.secondaryCta}
              </Link>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#5A6175]">{dict.hero.trustLine}</p>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-6 bg-[#121829] text-white border-[#121829]">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <img
                  src="/brand/svg/forma-logo-on-dark.svg"
                  alt="Forma"
                  className="h-7 w-auto"
                  width={103}
                  height={28}
                />
                <span className="rounded-full bg-[#FF7A33]/20 px-3 py-1 text-xs font-semibold text-[#FF7A33]">
                  360px Mobile-First
                </span>
              </div>
              <div className="mt-5 space-y-4">
                <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <p className="text-xs uppercase tracking-wider text-white/60">
                    {dict.brand.tagline}
                  </p>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-white/90">
                      {dict.common.startingFrom}
                    </span>
                    <PriceTag
                      amount={1999}
                      locale={locale}
                      className="text-white [&_span]:text-white"
                      size="lg"
                    />
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-white/85">
                  {dict.foundation.cards.map((item) => (
                    <li key={item.title} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 text-[#FF7A33] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="mb-8 space-y-2">
          <Badge variant="default">{dict.foundation.phaseTag}</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
            {dict.foundation.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#5A6175] max-w-2xl">
            {dict.foundation.subtext}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {dict.foundation.cards.map((card, index) => {
            const Icon = icons[index] ?? CheckCircle2;
            return (
              <Card key={card.title} className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8590C]/10 text-[#E8590C]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#121829]">{card.title}</h3>
                <p className="text-sm text-[#5A6175] leading-relaxed">{card.body}</p>
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}

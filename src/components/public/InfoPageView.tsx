"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card } from "@/components/ui";
import type { PublicPageDoc } from "@/lib/catalog";

export function InfoPageView({ page }: { page: PublicPageDoc }) {
  const { locale, dict } = useLanguage();
  const title = locale === "bn" ? page.title_bn : page.title_en;
  const body = locale === "bn" ? page.body_bn : page.body_en;

  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="space-y-2">
        <Badge variant="default">{dict.brand.name}</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121829]">{title}</h1>
      </div>

      <Card className="space-y-4">
        {body.split("\n").map((para, idx) => (
          <p key={idx} className="text-base text-[#121829] leading-relaxed">
            {para}
          </p>
        ))}
      </Card>

      <div className="pt-2">
        <Link
          href="/templates"
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E8590C] px-5 text-sm font-bold text-white hover:bg-[#cf4e08]"
        >
          <span>{dict.hero.primaryCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

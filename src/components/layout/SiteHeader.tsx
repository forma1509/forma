"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, Globe, ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { PublicSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function SiteHeader({ settings }: { settings: PublicSiteSettings }) {
  const { locale, dict, setLocale } = useLanguage();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { href: "/templates", label: dict.nav.templates },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/#how-it-works", label: dict.nav.howItWorks },
    { href: "/track", label: dict.nav.trackOrder },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e2db] bg-[#F5F3F0]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8590C] rounded-lg"
          aria-label={settings.businessName}
        >
          <img
            src={settings.logoPrimaryUrl}
            alt={settings.businessName}
            className="h-8 w-auto"
            width={118}
            height={32}
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#121829] hover:text-[#E8590C] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-xl border border-[#d6d3cb] bg-white p-0.5"
            role="group"
            aria-label={dict.nav.languageLabel}
          >
            <Globe className="ml-2 mr-1 hidden sm:block h-4 w-4 text-[#5A6175]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLocale("bn")}
              className={cn(
                "min-h-[40px] px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                locale === "bn" ? "bg-[#121829] text-white" : "text-[#5A6175] hover:text-[#121829]"
              )}
              aria-pressed={locale === "bn"}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "min-h-[40px] px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                locale === "en" ? "bg-[#121829] text-white" : "text-[#5A6175] hover:text-[#121829]"
              )}
              aria-pressed={locale === "en"}
            >
              EN
            </button>
          </div>

          <Link
            href="/templates"
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8590C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#cf4e08] transition-colors shadow-sm"
          >
            <span>{dict.nav.startNow}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.menuClose : dict.nav.menuOpen}
            className="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#d6d3cb] bg-white text-[#121829] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[#e5e2db] bg-white px-4 py-4 shadow-md">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center rounded-xl px-3 text-base font-semibold text-[#121829] hover:bg-[#F5F3F0]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/templates"
              onClick={() => setMobileOpen(false)}
              className="mt-2 min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 py-2.5 text-base font-semibold text-white"
            >
              <span>{dict.nav.startNow}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

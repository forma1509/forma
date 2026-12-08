"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Globe, ArrowRight, Sparkles, User } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { PublicSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function SiteHeader({
  settings,
  clientName = null,
  isSignedIn = false,
}: {
  settings: PublicSiteSettings;
  clientName?: string | null;
  isSignedIn?: boolean;
}) {
  const { locale, dict, setLocale } = useLanguage();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { href: "/templates", label: dict.nav.templates },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/#how-it-works", label: dict.nav.howItWorks },
    { href: "/track", label: dict.nav.trackOrder },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/65">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded-lg transition-transform hover:scale-[1.01]"
          aria-label={settings.businessName}
        >
          {settings.logoPrimaryUrl &&
          settings.logoPrimaryUrl !== "/brand/svg/forma-logo-primary.svg" ? (
            <img
              src={`${settings.logoPrimaryUrl}${settings.logoPrimaryUrl.includes("?") ? "&" : "?"}v=2`}
              alt={settings.businessName}
              className="h-8 w-auto"
              width={118}
              height={32}
            />
          ) : (
            <>
              <img
                src="/brand/forma-logo-mark.png?v=2"
                alt=""
                className="h-8 w-8 rounded-xl object-contain shrink-0 shadow-xs"
                width={32}
                height={32}
              />
              <span className="font-display text-xl font-extrabold tracking-tight text-[#0F172A]">
                {settings.businessName}
              </span>
            </>
          )}
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = item.href !== "/#how-it-works" && pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-2 text-[13px] font-semibold transition-colors",
                  active
                    ? "text-[#0284C7]"
                    : "text-slate-600 hover:text-[#0F172A]"
                )}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0284C7]"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex items-center rounded-full border border-slate-200/90 bg-slate-100/70 p-0.5"
            role="group"
            aria-label={dict.nav.languageLabel}
          >
            <Globe className="ml-2 mr-1 hidden sm:block h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLocale("bn")}
              className={cn(
                "min-h-[30px] px-2.5 rounded-full text-[11px] font-bold transition-all cursor-pointer",
                locale === "bn" ? "bg-white text-[#0F172A] shadow-2xs" : "text-slate-500 hover:text-[#0F172A]"
              )}
              aria-pressed={locale === "bn"}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "min-h-[30px] px-2.5 rounded-full text-[11px] font-bold transition-all cursor-pointer",
                locale === "en" ? "bg-white text-[#0F172A] shadow-2xs" : "text-slate-500 hover:text-[#0F172A]"
              )}
              aria-pressed={locale === "en"}
            >
              EN
            </button>
          </div>

          <Link
            href={isSignedIn ? "/account" : "/login"}
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <User className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            <span className="max-w-[100px] truncate">
              {isSignedIn
                ? clientName || (locale === "bn" ? "প্রোফাইল" : "Profile")
                : locale === "bn"
                  ? "লগইন"
                  : "Login"}
            </span>
          </Link>

          <Link
            href="/templates"
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-all active:scale-[0.98] shadow-xs"
          >
            <span>{dict.nav.startNow}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6d3cb] bg-white text-[#121829] cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[#e5e2db] bg-white px-4 py-4 space-y-2 animate-forma-enter">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-semibold text-[#121829] hover:bg-[#F5F3F0]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={isSignedIn ? "/account" : "/login"}
            onClick={() => setMobileOpen(false)}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-base font-semibold text-[#121829] hover:bg-[#F5F3F0]"
          >
            <User className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
            <span>
              {isSignedIn
                ? clientName || (locale === "bn" ? "আমার প্রোফাইল" : "My Profile")
                : locale === "bn"
                  ? "ক্লায়েন্ট লগইন / প্রোফাইল"
                  : "Client Login / Sign Up"}
            </span>
          </Link>
          <Link
            href="/templates"
            onClick={() => setMobileOpen(false)}
            className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 text-base font-bold text-white"
          >
            <span>{dict.nav.startNow}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, User, X } from "lucide-react";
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
  const [scrolled, setScrolled] = React.useState(false);
  const isHome = pathname === "/";
  const dark = isHome && !scrolled && !mobileOpen;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => setMobileOpen(false), [pathname]);

  const navLinks = [
    { href: "/templates", label: dict.nav.templates },
    { href: "/#how-it-works", label: dict.nav.howItWorks },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/track", label: dict.nav.trackOrder },
  ];

  const customLogo =
    settings.logoPrimaryUrl && settings.logoPrimaryUrl !== "/brand/svg/forma-logo-primary.svg";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 border-b",
        dark
          ? "bg-[#0B1020] border-white/[.06]"
          : "bg-white/85 backdrop-blur-xl border-[#E7E6E1] supports-[backdrop-filter]:bg-white/75"
      )}
    >
      <div className="f-container flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg" aria-label={settings.businessName}>
          {customLogo ? (
            <img
              src={dark && settings.logoDarkUrl ? settings.logoDarkUrl : settings.logoPrimaryUrl}
              alt={settings.businessName}
              className="h-8 w-auto"
              width={118}
              height={32}
            />
          ) : (
            <>
              <img src="/brand/forma-logo-mark.png?v=2" alt="" className={cn("h-9 w-9 rounded-[10px] object-contain shrink-0", dark && "ring-1 ring-white/25")} width={36} height={36} />
              <span className={cn("text-[21px] font-extrabold tracking-tight", dark ? "text-white" : "text-[#121829]")}>
                {settings.businessName}
              </span>
            </>
          )}
        </Link>

        <nav className="hidden md:flex items-center gap-2" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = !item.href.includes("#") && pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "h-10 inline-flex items-center rounded-full border px-4 text-[14px] font-bold transition-all",
                  dark
                    ? active
                      ? "bg-white text-[#121829] border-white"
                      : "bg-white/10 border-white/25 text-white hover:bg-white/20"
                    : active
                      ? "bg-[#121829] text-white border-[#121829]"
                      : "bg-white border-[#D9D8D2] text-[#121829] shadow-[0_1px_2px_rgba(18,24,41,.06)] hover:border-[#121829] hover:-translate-y-px"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className={cn("inline-flex items-center rounded-full p-0.5 border", dark ? "border-white/25 bg-white/10" : "border-[#D9D8D2] bg-[#ECEBE6]")}
            role="group"
            aria-label={dict.nav.languageLabel}
          >
            {(["bn", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                aria-pressed={locale === l}
                className={cn(
                  "h-8 min-w-[40px] px-3 rounded-full text-[13px] font-bold transition-all cursor-pointer",
                  locale === l
                    ? dark
                      ? "bg-white text-[#121829]"
                      : "bg-[#121829] text-white shadow-sm"
                    : dark
                      ? "text-white/90 hover:text-white hover:bg-white/10"
                      : "text-[#121829] hover:bg-white"
                )}
              >
                {l === "bn" ? "বাং" : "EN"}
              </button>
            ))}
          </div>

          <Link
            href={isSignedIn ? "/account" : "/login"}
            className={cn(
              "hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-bold transition-colors",
              dark ? "bg-white/10 border-white/25 text-white hover:bg-white/20" : "bg-white border-[#D9D8D2] text-[#121829] hover:border-[#121829]"
            )}
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="max-w-[110px] truncate">
              {isSignedIn ? clientName || (locale === "bn" ? "প্রোফাইল" : "Profile") : locale === "bn" ? "লগইন" : "Log in"}
            </span>
          </Link>

          <Link href="/templates" className="hidden sm:inline-flex f-btn f-btn-primary h-10 px-5 text-[13.5px]">
            {dict.nav.startNow}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className={cn(
              "md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer",
              dark ? "border-white/15 text-white" : "border-[#E7E6E1] bg-white text-[#121829]"
            )}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[#E7E6E1] bg-white">
          <div className="f-container py-4 space-y-1">
            {navLinks.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="flex h-12 items-center rounded-xl px-3 text-[16px] font-semibold text-[#121829] hover:bg-[#F5F4F0]">
                {item.label}
              </Link>
            ))}
            <Link href={isSignedIn ? "/account" : "/login"} onClick={() => setMobileOpen(false)} className="flex h-12 items-center gap-2 rounded-xl px-3 text-[16px] font-semibold text-[#121829] hover:bg-[#F5F4F0]">
              <User className="h-4 w-4 text-[#FF7A30]" aria-hidden="true" />
              {isSignedIn ? clientName || (locale === "bn" ? "আমার প্রোফাইল" : "My profile") : locale === "bn" ? "লগইন / সাইন আপ" : "Log in / Sign up"}
            </Link>
            <Link href="/templates" onClick={() => setMobileOpen(false)} className="f-btn f-btn-primary w-full mt-3">
              {dict.nav.startNow} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

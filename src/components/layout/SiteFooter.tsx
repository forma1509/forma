"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { PublicPaymentBadge, PublicSiteSettings } from "@/lib/settings";

export function SiteFooter({
  settings,
  paymentBadges,
}: {
  settings: PublicSiteSettings;
  paymentBadges: PublicPaymentBadge[];
}) {
  const { locale, dict } = useLanguage();
  const bn = locale === "bn";
  const address = bn ? settings.addressBn : settings.addressEn;
  const customLogo = settings.logoDarkUrl && settings.logoDarkUrl !== "/brand/svg/forma-logo-on-dark.svg";

  const cols = [
    {
      title: bn ? "প্রোডাক্ট" : "Product",
      links: [
        { href: "/templates", label: dict.nav.templates },
        { href: "/pricing", label: dict.nav.pricing },
        { href: "/#how-it-works", label: dict.nav.howItWorks },
        { href: "/track", label: dict.nav.trackOrder },
      ],
    },
    {
      title: bn ? "কোম্পানি" : "Company",
      links: [
        { href: "/about", label: dict.footer.about },
        { href: "/contact", label: dict.footer.contact },
        { href: "/terms", label: dict.footer.terms },
        { href: "/privacy", label: dict.footer.privacy },
        { href: "/refund", label: dict.footer.refund },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#0B1020] text-white">
      <div className="absolute -top-40 right-0 h-80 w-[600px] rounded-full bg-[#FF7A30]/10 blur-[100px] pointer-events-none" />
      <div className="relative f-container pt-16 pb-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            {customLogo ? (
              <img src={settings.logoDarkUrl} alt={settings.businessName} className="h-9 w-auto" width={130} height={36} />
            ) : (
              <div className="inline-flex items-center gap-2.5">
                <img src="/brand/forma-logo-mark.png?v=2" alt="" className="h-10 w-10 rounded-[11px] object-contain ring-1 ring-white/15" width={40} height={40} />
                <span className="text-[23px] font-extrabold tracking-tight">{settings.businessName}</span>
              </div>
            )}
            <p className="mt-5 max-w-xs text-[14.5px] leading-relaxed text-white/55">{dict.footer.tagline}</p>
            <div className="mt-6 flex gap-2">
              {settings.facebookUrl ? (
                <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="h-10 px-4 inline-flex items-center gap-1.5 rounded-full border border-white/12 text-[13px] font-semibold text-white/80 hover:bg-white/[.06]">
                  Facebook <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {settings.instagramUrl ? (
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="h-10 px-4 inline-flex items-center gap-1.5 rounded-full border border-white/12 text-[13px] font-semibold text-white/80 hover:bg-white/[.06]">
                  Instagram <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="text-[13px] font-semibold text-white/40">{c.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[14.5px] text-white/75 hover:text-white transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-[13px] font-semibold text-white/40">{dict.footer.contactTitle}</h3>
            <ul className="mt-4 space-y-3 text-[14.5px] text-white/75">
              {settings.phone ? (
                <li>
                  <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="flex items-center gap-2.5 hover:text-white">
                    <Phone className="h-4 w-4 text-[#FF7A30]" /> {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 hover:text-white">
                    <Mail className="h-4 w-4 text-[#FF7A30]" /> {settings.email}
                  </a>
                </li>
              ) : null}
              {address ? (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#FF7A30]" /> {address}
                </li>
              ) : null}
            </ul>
            {paymentBadges.length ? (
              <div className="mt-6">
                <p className="text-[12px] text-white/40">{dict.footer.paymentsTitle}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {paymentBadges.map((m) => (
                    <span key={m.id} className="inline-flex items-center gap-1.5 rounded-lg bg-white/[.07] border border-white/10 px-2.5 h-8 text-[12px] font-semibold">
                      {m.logo_url ? <img src={m.logo_url} alt="" className="h-4 w-auto" /> : null}
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-16 select-none text-center font-extrabold tracking-[-0.06em] leading-none text-transparent bg-clip-text bg-gradient-to-b from-white/[.09] to-transparent text-[22vw] lg:text-[240px]">
          {settings.businessName}
        </div>

        <div className="mt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-[12.5px] text-white/45">
          <p>{dict.footer.copyright}</p>
          <Link href="/admin/login" rel="nofollow" className="text-white/30 hover:text-white/60 transition-colors">
            {dict.footer.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}

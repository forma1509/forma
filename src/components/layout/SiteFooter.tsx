"use client";

import * as React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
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
  const address = locale === "bn" ? settings.addressBn : settings.addressEn;

  return (
    <footer className="bg-[#0B101B] text-white border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            {settings.logoDarkUrl &&
            settings.logoDarkUrl !== "/brand/svg/forma-logo-on-dark.svg" ? (
              <img
                src={`${settings.logoDarkUrl}${settings.logoDarkUrl.includes("?") ? "&" : "?"}v=2`}
                alt={settings.businessName}
                className="h-8 w-auto"
                width={118}
                height={32}
              />
            ) : (
              <div className="inline-flex items-center gap-2.5">
                <img
                  src="/brand/forma-logo-mark.png?v=2"
                  alt=""
                  className="h-8 w-8 rounded-lg object-contain shrink-0 ring-1 ring-white/15"
                  width={32}
                  height={32}
                />
                <span className="font-display text-xl font-extrabold tracking-tight text-white">
                  {settings.businessName}
                </span>
              </div>
            )}
            <p className="text-sm text-white/75 leading-relaxed">{dict.footer.tagline}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF7A33]">
              {dict.footer.linksTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/templates" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.nav.templates}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href="/track" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.footer.about}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF7A33]">
              {dict.footer.legalTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/contact" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.footer.contact}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/refund" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                  {dict.footer.refund}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF7A33]">
                {dict.footer.contactTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-white/80">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#FF7A33] shrink-0" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#FF7A33] shrink-0" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FF7A33] shrink-0" aria-hidden="true" />
                  <span>{address}</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-white/70">{dict.footer.paymentsTitle}</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {paymentBadges.map((method) => (
                  <span
                    key={method.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    {method.logo_url ? (
                      <img src={method.logo_url} alt={method.name} className="h-4 w-auto" />
                    ) : null}
                    <span>{method.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60">
          <p>{dict.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              Facebook
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              Instagram
            </a>
            <Link
              href="/admin/login"
              rel="nofollow"
              className="text-white/35 hover:text-white/70 transition-colors"
            >
              {dict.footer.admin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

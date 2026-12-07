"use client";

import * as React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/layout/LanguageProvider";
import {
  COOKIE_CONSENT_KEY,
  captureUtmAndFbCookies,
  trackGaEvent,
  trackMetaEvent,
} from "@/lib/analytics";

export function TrackingScripts({
  metaPixelId,
  ga4Id,
  turnstileSiteKey,
}: {
  metaPixelId: string;
  ga4Id: string;
  turnstileSiteKey: string;
}) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const [consent, setConsent] = React.useState<"unknown" | "accepted" | "declined">("unknown");

  const hasTrackers = Boolean(metaPixelId.trim() || ga4Id.trim());

  React.useEffect(() => {
    captureUtmAndFbCookies();
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (saved === "accepted" || saved === "declined") {
        setConsent(saved);
      }
    } catch {
      // Ignore
    }
  }, []);

  React.useEffect(() => {
    if (consent !== "accepted" || !hasTrackers) return;
    trackMetaEvent("PageView");
    trackGaEvent("page_view", { page_path: pathname });
  }, [pathname, consent, hasTrackers]);

  const handleAccept = () => {
    setConsent("accepted");
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
    } catch {
      // Ignore
    }
  };

  const handleDecline = () => {
    setConsent("declined");
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
    } catch {
      // Ignore
    }
  };

  return (
    <>
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}

      {consent === "accepted" && metaPixelId.trim() ? (
        <Script id="forma-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId.replace(/[^a-zA-Z0-9_-]/g, "")}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {consent === "accepted" && ga4Id.trim() ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id.trim())}`}
            strategy="afterInteractive"
          />
          <Script id="forma-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id.replace(/[^a-zA-Z0-9_-]/g, "")}');`}
          </Script>
        </>
      ) : null}

      {hasTrackers && consent === "unknown" ? (
        <aside
          aria-label="Cookie notice"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-2xl bg-[#121829] text-white p-4 shadow-xl border border-white/10 space-y-3"
        >
          <p className="text-xs leading-relaxed text-white/85">
            {locale === "bn"
              ? "আমরা সাইটের অভিজ্ঞতা ও বিজ্ঞাপনের কার্যকারিতা বুঝতে কুকি ব্যবহার করি।"
              : "We use cookies to improve your experience and measure ad performance."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAccept}
              className="min-h-[40px] flex-1 rounded-xl bg-[#E8590C] px-3 text-xs font-bold text-white cursor-pointer"
            >
              {locale === "bn" ? "সম্মতি দিন" : "Accept"}
            </button>
            <button
              type="button"
              onClick={handleDecline}
              className="min-h-[40px] rounded-xl bg-white/10 px-3 text-xs font-semibold text-white/80 cursor-pointer"
            >
              {locale === "bn" ? "বাদ দিন" : "Decline"}
            </button>
          </div>
        </aside>
      ) : null}
    </>
  );
}

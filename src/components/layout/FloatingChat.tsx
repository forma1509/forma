"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { trackContactClick } from "@/lib/analytics";
import type { PublicSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function FloatingChat({ settings }: { settings: PublicSiteSettings }) {
  const { dict } = useLanguage();
  const pathname = usePathname();
  const hasStickyBar = pathname?.startsWith("/customize") || pathname?.startsWith("/order");
  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : "#";

  return (
    <div
      className={cn(
        "fixed right-4 z-30 flex flex-col gap-2.5 transition-all",
        hasStickyBar ? "bottom-20" : "bottom-4"
      )}
    >
      {settings.messengerUrl ? (
        <a
          href={settings.messengerUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackContactClick("messenger")}
          aria-label={dict.chat.messenger}
          title={dict.chat.messenger}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#121829] text-white shadow-lg hover:bg-[#1e2740] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8590C]"
        >
          <Send className="h-5 w-5" aria-hidden="true" />
        </a>
      ) : null}
      {cleanPhone ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackContactClick("whatsapp")}
          aria-label={dict.chat.whatsapp}
          title={dict.chat.whatsapp}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E8590C] text-white shadow-lg hover:bg-[#cf4e08] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121829]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

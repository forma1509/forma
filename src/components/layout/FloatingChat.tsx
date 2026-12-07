"use client";

import * as React from "react";
import { MessageCircle, Send } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { PublicSiteSettings } from "@/lib/settings";

export function FloatingChat({ settings }: { settings: PublicSiteSettings }) {
  const { dict } = useLanguage();
  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : "#";

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2.5">
      {settings.messengerUrl ? (
        <a
          href={settings.messengerUrl}
          target="_blank"
          rel="noreferrer"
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

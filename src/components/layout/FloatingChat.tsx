"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  Send,
  X,
  Sparkles,
  PhoneCall,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { trackContactClick } from "@/lib/analytics";
import type { PublicSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const STARTER_PROMPTS = {
  en: [
    "Compare Basic, Pro & Ultra packages",
    "What is included with custom domain?",
    "How does bKash TrxID payment work?",
  ],
  bn: [
    "প্যাকেজগুলোর দাম ও সুবিধা তুলনা করুন",
    "ডোমেইন ও কাস্টম ফিচার কীভাবে কাজ করে?",
    "bKash / Nagad পেমেন্ট কীভাবে ভেরিফাই হয়?",
  ],
} as const;

export function FloatingChat({ settings }: { settings: PublicSiteSettings }) {
  const { locale, dict } = useLanguage();
  const pathname = usePathname();
  const hasStickyBar = pathname?.startsWith("/customize") || pathname?.startsWith("/order");
  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : "";

  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const greetingText =
    locale === "bn"
      ? "আসসালামু আলাইকুম! আমি ফরমা লাইভ সাপোর্ট। প্যাকেজ, টেমপ্লেট, ডোমেইন বা অর্ডার নিয়ে যেকোনো প্রশ্ন করতে পারেন।"
      : "Hi there! Welcome to Forma Live Chat. Ask anything about store packages, templates, custom domains, or bKash/Nagad setup.";

  const [messages, setMessages] = React.useState<ChatMessage[]>(() => [
    { id: "welcome", role: "assistant", text: greetingText },
  ]);

  React.useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ id: "welcome", role: "assistant", text: greetingText }];
      }
      return prev;
    });
  }, [greetingText]);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [open]);

  async function sendMessage(rawText?: string) {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    if (!rawText) setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== "welcome" || nextMessages.length === 1)
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          messages: historyPayload,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error ||
            (locale === "bn"
              ? "মেসেজ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা WhatsApp-এ নক দিন।"
              : "Could not send message right now. Please retry or tap WhatsApp above.")
        );
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.reply!,
          },
        ]);
      }
    } catch {
      setErrorMsg(
        locale === "bn"
          ? "নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "Network issue detected. Please retry or use WhatsApp above."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setErrorMsg(null);
    setMessages([{ id: "welcome", role: "assistant", text: greetingText }]);
  }

  return (
    <>
      {open ? (
        <div
          role="dialog"
          aria-label={locale === "bn" ? "ফরমা লাইভ চ্যাট" : "Forma Live Chat"}
          className={cn(
            "fixed right-3 sm:right-4 z-40 w-[370px] max-w-[calc(100vw-24px)] rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col animate-forma-enter",
            hasStickyBar ? "bottom-36" : "bottom-20"
          )}
          style={{ height: "min(520px, calc(100dvh - 108px))" }}
        >
          {/* Dark Precision Header */}
          <div className="bg-[#0B101B] text-white px-4 py-3 border-b border-white/10 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF7A30] text-white font-extrabold text-sm shrink-0 shadow-sm">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B101B]"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold leading-tight truncate">
                    {locale === "bn" ? "ফরমা লাইভ চ্যাট" : "Forma Live Chat"}
                  </p>
                  <p className="text-[11px] text-emerald-300/95 font-medium flex items-center gap-1.5">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {locale === "bn" ? "সক্রিয় • AI + টিম সাপোর্ট" : "Online • Instant AI + Team"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  title={locale === "bn" ? "নতুন চ্যাট" : "Reset chat"}
                  aria-label={locale === "bn" ? "নতুন চ্যাট" : "Reset chat"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={locale === "bn" ? "চ্যাট বন্ধ করুন" : "Close live chat"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Direct Human Handoff Pills */}
            {cleanPhone || settings.messengerUrl ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                  {locale === "bn" ? "সরাসরি মানুষ:" : "Human team:"}
                </span>
                {cleanPhone ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackContactClick("whatsapp")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
                  >
                    <PhoneCall className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-75" aria-hidden="true" />
                  </a>
                ) : null}
                {settings.messengerUrl ? (
                  <a
                    href={settings.messengerUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackContactClick("messenger")}
                    className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-400/30 px-2.5 py-0.5 text-[11px] font-bold text-orange-200 hover:bg-orange-500/30 transition"
                  >
                    <Send className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>Messenger</span>
                    <ExternalLink className="h-2.5 w-2.5 opacity-75" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Messages Scroll Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-[#F8FAFC] px-3.5 py-3.5 space-y-3"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line shadow-2xs",
                    m.role === "user"
                      ? "bg-[#0B101B] text-white rounded-br-sm"
                      : "bg-white border border-slate-200 text-[#0B101B] rounded-bl-sm"
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {messages.length <= 1 && !loading ? (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {STARTER_PROMPTS[locale].map((promptText) => (
                  <button
                    key={promptText}
                    type="button"
                    onClick={() => sendMessage(promptText)}
                    className="rounded-full border border-[#FF7A30]/30 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0B101B] hover:border-[#FF7A30] hover:bg-[#FFF5F0] transition cursor-pointer text-left"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            ) : null}

            {loading ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            ) : null}

            {errorMsg ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 font-medium">
                {errorMsg}
              </div>
            ) : null}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="border-t border-slate-200 bg-white px-3 py-2.5 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "আপনার প্রশ্ন লিখুন..."
                  : "Ask about pricing, templates, domain..."
              }
              maxLength={1000}
              disabled={loading}
              className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0B101B] placeholder:text-slate-400 focus:border-[#FF7A30] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={locale === "bn" ? "পাঠান" : "Send message"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF7A30] text-white hover:bg-[#E8590C] disabled:opacity-50 transition cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      ) : null}

      {/* Floating Bottom-Right Launcher */}
      <div
        className={cn(
          "fixed right-4 z-40 flex items-center gap-2.5 transition-all",
          hasStickyBar ? "bottom-20" : "bottom-4"
        )}
      >
        {!open && settings.messengerUrl ? (
          <a
            href={settings.messengerUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackContactClick("messenger")}
            aria-label={dict.chat.messenger}
            title={dict.chat.messenger}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur-md border border-slate-200/90 text-[#0F172A] shadow-md hover:border-orange-400 hover:text-[#C2410C] transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : null}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={
            open
              ? locale === "bn"
                ? "লাইভ চ্যাট বন্ধ করুন"
                : "Close Live Chat"
              : locale === "bn"
                ? "লাইভ চ্যাট চালু করুন"
                : "Open Live Chat"
          }
          className="relative inline-flex h-11 items-center gap-2 rounded-full bg-[#0F172A]/95 backdrop-blur-md border border-white/15 px-4 text-white font-bold text-xs shadow-xl shadow-slate-900/20 hover:bg-[#0284C7] transition-all hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 cursor-pointer"
        >
          {open ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <MessageCircle className="h-4 w-4 text-orange-300" aria-hidden="true" />
              <span className="hidden sm:inline">
                {locale === "bn" ? "লাইভ চ্যাট" : "Live Chat"}
              </span>
              <span
                className="h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0F172A]"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </>
  );
}

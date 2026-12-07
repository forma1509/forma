"use client";

import * as React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input } from "@/components/ui";
import type { PublicPageDoc } from "@/lib/catalog";
import type { PublicSiteSettings } from "@/lib/settings";
import { contactInquirySchema } from "@/lib/schemas";

export function ContactPageView({
  page,
  settings,
}: {
  page: PublicPageDoc;
  settings: PublicSiteSettings;
}) {
  const { locale, dict } = useLanguage();
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [businessName, setBusinessName] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState("");

  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, "");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const parsed = contactInquirySchema.safeParse({ name, phone, businessName, message });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setErrorMsg(d.error ?? "Failed to send");
        return;
      }
      setStatusMsg(dict.contactPage.sentSuccess);
      setName("");
      setPhone("");
      setBusinessName("");
      setMessage("");
    } catch {
      setErrorMsg("Network error");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <Badge variant="orange">{dict.contactPage.badge}</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121829]">
          {locale === "bn" ? page.title_bn : page.title_en}
        </h1>
        <p className="text-sm sm:text-base text-[#5A6175]">
          {locale === "bn" ? page.body_bn : page.body_en}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#E8590C] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#5A6175]">{dict.contactPage.phoneLabel}</p>
                <p className="text-sm font-bold text-[#121829]">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-[#E8590C] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#5A6175]">{dict.contactPage.emailLabel}</p>
                <a href={`mailto:${settings.email}`} className="text-sm font-bold text-[#121829] hover:underline">
                  {settings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#E8590C] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#5A6175]">{dict.contactPage.addressLabel}</p>
                <p className="text-sm font-bold text-[#121829]">
                  {locale === "bn" ? settings.addressBn : settings.addressEn}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-[#E8590C] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#5A6175]">{dict.contactPage.hoursLabel}</p>
                <p className="text-sm font-bold text-[#121829]">
                  {locale === "bn" ? settings.officeHoursBn : settings.officeHoursEn}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#e5e2db]">
              {cleanWa ? (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E8590C] px-4 text-xs font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactStrip.whatsappBtn}</span>
                </a>
              ) : null}
              {settings.messengerUrl ? (
                <a
                  href={settings.messengerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#d6d3cb] px-4 text-xs font-bold text-[#121829]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactStrip.messengerBtn}</span>
                </a>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="md:col-span-7">
          <Card>
            <h2 className="text-lg font-extrabold text-[#121829] mb-4">
              {dict.contactPage.formTitle}
            </h2>
            <form onSubmit={onSubmit} className="space-y-4">
              <Input
                label={dict.contactPage.nameLabel}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label={dict.contactPage.phoneInputLabel}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <Input
                label={dict.contactPage.businessLabel}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
              <div className="space-y-1.5">
                <label htmlFor="contact-msg" className="block text-sm font-semibold text-[#121829]">
                  {dict.contactPage.messageLabel}
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-base text-[#121829] focus-visible:outline-2 focus-visible:outline-[#E8590C]"
                />
              </div>

              {errorMsg ? (
                <p className="text-sm font-medium text-red-700" role="alert">
                  {errorMsg}
                </p>
              ) : null}
              {statusMsg ? (
                <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm font-medium text-emerald-800" role="status">
                  {statusMsg}
                </p>
              ) : null}

              <Button type="submit" variant="primary" fullWidth disabled={sending}>
                {dict.contactPage.sendBtn}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
}

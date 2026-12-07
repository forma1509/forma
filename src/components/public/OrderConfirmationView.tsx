"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Search } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Card, PriceTag } from "@/components/ui";
import { formatNumber } from "@/i18n/format";
import { trackContactClick } from "@/lib/analytics";

export interface SafeOrderConfirmation {
  orderCode: string;
  businessName: string;
  status: string;
  paymentStatus: string;
  total: number;
  advanceAmount: number;
  deliveryDays: number;
}

export function OrderConfirmationView({
  order,
  whatsappNumber,
}: {
  order: SafeOrderConfirmation;
  whatsappNumber: string;
}) {
  const { locale, dict } = useLanguage();
  const cleanWa = whatsappNumber.replace(/[^\d]/g, "");
  const waText = encodeURIComponent(
    locale === "bn"
      ? `হ্যালো Forma টিম, আমি একটি ওয়েবসাইট অর্ডার করেছি। আমার অর্ডার কোড: ${order.orderCode} (${order.businessName})`
      : `Hello Forma team, I placed a website order. Order code: ${order.orderCode} (${order.businessName})`
  );

  return (
    <section className="mx-auto max-w-2xl px-4 sm:px-6 py-12 space-y-6">
      <Card className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <Badge variant="success">
              {dict.track.statuses[order.status] ?? order.status}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
              {locale === "bn" ? "আপনার অর্ডার সম্পন্ন হয়েছে!" : "Order confirmed!"}
            </h1>
            <p className="text-sm text-[#5A6175]">
              {locale === "bn"
                ? "আপনার অর্ডার কোড সংরক্ষণ করুন। আমাদের টিম শীঘ্রই যোগাযোগ করবে।"
                : "Save your order code below. Our team will reach out shortly."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#121829] text-white p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-white/60">
              {locale === "bn" ? "অর্ডার কোড" : "Order code"}
            </p>
            <p className="text-2xl font-extrabold tracking-wide text-[#FF7A33]">
              {order.orderCode}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/60">
              {locale === "bn" ? "সম্ভাব্য ডেলিভারি" : "Expected delivery"}
            </p>
            <p className="text-sm font-bold">
              {formatNumber(order.deliveryDays, locale)} {dict.common.days}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm border-t border-[#e5e2db] pt-4">
          <div>
            <dt className="text-xs text-[#5A6175]">{dict.track.businessLabel}</dt>
            <dd className="font-bold text-[#121829] mt-0.5">{order.businessName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6175]">{dict.track.paymentLabel}</dt>
            <dd className="font-bold text-[#121829] mt-0.5">
              {dict.track.paymentStatuses[order.paymentStatus] ?? order.paymentStatus}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6175]">{dict.track.totalLabel}</dt>
            <dd className="mt-0.5">
              <PriceTag amount={order.total} locale={locale} size="sm" />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6175]">{dict.track.advanceLabel}</dt>
            <dd className="mt-0.5">
              <PriceTag amount={order.advanceAmount} locale={locale} size="sm" />
            </dd>
          </div>
        </dl>

        <div className="rounded-xl bg-[#F5F3F0] p-4 space-y-1.5 text-sm text-[#121829]">
          <p className="font-bold">{locale === "bn" ? "পরবর্তী ধাপ কী?" : "What happens next?"}</p>
          <p className="text-xs sm:text-sm text-[#5A6175] leading-relaxed">
            {locale === "bn"
              ? `১. আমাদের টিম আপনার পেমেন্ট/তথ্য যাচাই করবে। ২. ${formatNumber(order.deliveryDays, locale)} কর্মদিবসের মধ্যে আপনার ওয়েবসাইটের ডেমো লিংক পাঠাবে। ৩. আপনার অনুমোদনের পর লাইভ ডোমেইনে বুঝিয়ে দেবে।`
              : `1. Our team verifies your payment and details. 2. We build your store and send a preview link within ${order.deliveryDays} business days. 3. After your approval, we hand over the live site.`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {cleanWa ? (
            <a
              href={`https://wa.me/${cleanWa}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackContactClick("whatsapp")}
              className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 text-sm font-bold text-white hover:bg-[#cf4e08]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "হোয়াটসঅ্যাপে টিমকে মেসেজ দিন"
                  : "Message Forma on WhatsApp"}
              </span>
            </a>
          ) : null}
          <Link
            href="/track"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-4 text-sm font-bold text-[#121829] hover:bg-[#F5F3F0]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{dict.nav.trackOrder}</span>
          </Link>
        </div>
      </Card>
    </section>
  );
}

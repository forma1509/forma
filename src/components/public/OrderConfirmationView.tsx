"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Printer, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, PriceTag } from "@/components/ui";
import { formatNumber, formatPrice } from "@/i18n/format";
import { trackContactClick } from "@/lib/analytics";

export interface SafeOrderReceipt {
  orderCode: string;
  receiptNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  businessName: string;
  packageName: string;
  afterServiceMonths: number;
  domainChoice: string;
  domainName: string | null;
  domainFee: number;
  couponCode: string | null;
  subtotal: number;
  addonsTotal: number;
  discountTotal: number;
  total: number;
  advanceAmount: number;
  deliveryDays: number;
  status: string;
  paymentStatus: string;
  paymentMethodName: string;
  trxid: string | null;
  senderNumber: string | null;
  trackToken: string;
  catalogFeatures: string[];
  customFeatures: string[];
}

export function OrderConfirmationView({
  order,
  whatsappNumber,
  businessName = "Forma",
}: {
  order: SafeOrderReceipt;
  whatsappNumber: string;
  businessName?: string;
}) {
  const { locale, dict } = useLanguage();
  const [paymentStatus, setPaymentStatus] = React.useState(order.paymentStatus);
  const [checkingSms, setCheckingSms] = React.useState(false);

  const cleanWa = whatsappNumber.replace(/[^\d]/g, "");
  const waText = encodeURIComponent(
    locale === "bn"
      ? `হ্যালো Forma টিম, আমি একটি ওয়েবসাইট অর্ডার করেছি। অর্ডার কোড: ${order.orderCode} (${order.businessName})`
      : `Hello Forma team, I placed a website order. Order code: ${order.orderCode} (${order.businessName})`
  );

  const checkAutoVerification = React.useCallback(async () => {
    setCheckingSms(true);
    try {
      const res = await fetch("/api/orders/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode: order.orderCode, token: order.trackToken }),
      });
      const data = (await res.json()) as { verified?: boolean; paymentStatus?: string };
      if (data.paymentStatus) setPaymentStatus(data.paymentStatus);
    } finally {
      setCheckingSms(false);
    }
  }, [order.orderCode, order.trackToken]);

  React.useEffect(() => {
    if (paymentStatus !== "submitted" || !order.trxid) return;
    let checks = 0;
    const interval = window.setInterval(() => {
      checks += 1;
      if (checks > 24) {
        window.clearInterval(interval);
        return;
      }
      checkAutoVerification();
    }, 5000);
    return () => window.clearInterval(interval);
  }, [paymentStatus, order.trxid, checkAutoVerification]);

  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
      <Card className="space-y-6 print:shadow-none print:border-black/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="success">{dict.track.statuses[order.status] ?? order.status}</Badge>
                <Badge variant={paymentStatus === "verified" ? "success" : "orange"}>
                  {paymentStatus === "verified"
                    ? locale === "bn"
                      ? "অটো-ভেরিফাইড ✓"
                      : "Payment Auto-Verified ✓"
                    : dict.track.paymentStatuses[paymentStatus] ?? paymentStatus}
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
                {locale === "bn" ? "আপনার অর্ডার ও রিসিট সম্পন্ন!" : "Order Confirmed & Receipt Issued"}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            {paymentStatus !== "verified" && order.trxid ? (
              <Button variant="outline" size="sm" onClick={checkAutoVerification} disabled={checkingSms}>
                <RefreshCw className={`h-3.5 w-3.5 ${checkingSms ? "animate-spin" : ""}`} />
                <span>{locale === "bn" ? "SMS যাচাই চেক করুন" : "Check SMS Match"}</span>
              </Button>
            ) : null}
            <Button variant="dark" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "রিসিট প্রিন্ট / PDF" : "Print / Download Receipt"}</span>
            </Button>
          </div>
        </div>

        {/* Official Receipt Header */}
        <div className="rounded-2xl bg-[#121829] text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-white/60">
              {businessName} OFFICIAL PAYMENT RECEIPT
            </p>
            <p className="text-xl font-extrabold text-[#FF7A30] font-mono">{order.receiptNumber}</p>
            <p className="text-xs text-white/75 mt-0.5">Order: {order.orderCode}</p>
          </div>
          <div className="text-right font-mono">
            <p className="text-xs text-white/60">Date</p>
            <p className="text-xs font-bold">
              {new Date(order.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="text-xs text-[#FF7A30] mt-1">
              Delivery: {formatNumber(order.deliveryDays, locale)} {dict.common.days}
            </p>
          </div>
        </div>

        {/* Customer & Payment Details */}
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm border-b border-[#e5e2db] pb-4">
          <div>
            <dt className="text-xs text-[#5A6175]">Customer</dt>
            <dd className="font-bold text-[#121829]">{order.customerName}</dd>
            <dd className="text-xs text-[#5A6175]">{order.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6175]">{dict.track.businessLabel}</dt>
            <dd className="font-bold text-[#121829]">{order.businessName}</dd>
            <dd className="text-xs text-[#5A6175]">
              {order.packageName}
              {order.afterServiceMonths > 0 ? ` (${order.afterServiceMonths}m service)` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6175]">Payment Info</dt>
            <dd className="font-bold text-[#121829]">{order.paymentMethodName}</dd>
            <dd className="text-xs font-mono text-[#5A6175]">
              {order.trxid ? `TrxID: ${order.trxid}` : "Pay after discussion"}
            </dd>
          </div>
        </dl>

        {/* Line Items Receipt Table */}
        <div className="rounded-2xl border border-[#e5e2db] bg-[#faf9f6] p-4 space-y-2 text-sm">
          <div className="flex justify-between text-[#121829]">
            <span>Package ({order.packageName})</span>
            <span className="font-mono font-bold">{formatPrice(order.subtotal, locale)}</span>
          </div>
          <div className="flex justify-between text-[#5A6175]">
            <span>
              Domain ({order.domainChoice === "need_domain" ? order.domainName || "Custom Domain" : "Own / None"})
            </span>
            <span className="font-mono">
              {order.domainFee > 0 ? formatPrice(order.domainFee, locale) : "Included / ৳0"}
            </span>
          </div>
          <div className="flex justify-between text-[#5A6175]">
            <span>
              Extra features ({order.catalogFeatures.length} catalog + {order.customFeatures.length} custom)
            </span>
            <span className="font-mono">{formatPrice(order.addonsTotal, locale)}</span>
          </div>
          {order.discountTotal > 0 ? (
            <div className="flex justify-between font-bold text-emerald-700">
              <span>Coupon Discount ({order.couponCode})</span>
              <span className="font-mono">-{formatPrice(order.discountTotal, locale)}</span>
            </div>
          ) : null}
          <div className="flex justify-between font-extrabold text-base text-[#121829] pt-2 border-t border-[#e5e2db]">
            <span>Total Order Amount</span>
            <PriceTag amount={order.total} locale={locale} size="sm" />
          </div>
          <div className="flex justify-between text-xs font-bold text-[#E8590C]">
            <span>Advance Paid / Submitted</span>
            <span className="font-mono">{formatPrice(order.advanceAmount, locale)}</span>
          </div>
          <div className="flex justify-between text-xs text-[#5A6175]">
            <span>Due on Handover</span>
            <span className="font-mono">
              {formatPrice(Math.max(0, order.total - order.advanceAmount), locale)}
            </span>
          </div>
        </div>

        {/* Selected Custom Features Summary */}
        {order.customFeatures.length > 0 ? (
          <div className="rounded-xl border border-[#e5e2db] bg-white p-3.5 text-xs space-y-1">
            <p className="font-bold text-[#121829]">Customer Requested Custom Features:</p>
            <p className="text-[#5A6175]">{order.customFeatures.join(" · ")}</p>
          </div>
        ) : null}

        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center gap-2 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {paymentStatus === "verified"
              ? locale === "bn"
                ? "আপনার পেমেন্ট স্বয়ংক্রিয় SMS সিস্টেমে যাচাই সম্পন্ন হয়েছে। কাজ দ্রুত শুরু হচ্ছে।"
                : "Your payment has been automatically verified against our SMS payment gateway log."
              : locale === "bn"
                ? "আপনার TrxID জমা হয়েছে। পেমেন্ট SMS ম্যাচ হলে স্বয়ংক্রিয়ভাবে Verified হয়ে যাবে।"
                : "Your TrxID is logged. As soon as the merchant confirmation SMS matches, verification turns green automatically."}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 print:hidden">
          {cleanWa ? (
            <a
              href={`https://wa.me/${cleanWa}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackContactClick("whatsapp")}
              className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 text-sm font-bold text-white hover:bg-[#cf4e08]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{locale === "bn" ? "হোয়াটসঅ্যাপে রিসিট পাঠান" : "Send receipt on WhatsApp"}</span>
            </a>
          ) : null}
          <Link
            href={`/track?code=${encodeURIComponent(order.orderCode)}`}
            className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6d3cb] bg-white px-4 text-sm font-bold text-[#121829] hover:bg-[#F5F3F0]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track order status"}</span>
          </Link>
        </div>
      </Card>
    </section>
  );
}

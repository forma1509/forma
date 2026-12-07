"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, Upload, ArrowRight, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, EmptyState, Input, PriceTag, Select, Toast } from "@/components/ui";
import type {
  PublicFeature,
  PublicPackage,
  PublicPaymentMethod,
  PublicTemplate,
} from "@/lib/catalog";
import type { PublicSiteSettings } from "@/lib/settings";
import type { CustomizerState } from "@/customizer/types";
import { calculateOrderPricing } from "@/lib/pricing";
import { formatNumber, formatPrice } from "@/i18n/format";
import { trackGaEvent, trackMetaEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export function OrderCheckoutView({
  templates,
  packages,
  features,
  paymentMethods,
  settings,
  turnstileSiteKey,
}: {
  templates: PublicTemplate[];
  packages: PublicPackage[];
  features: PublicFeature[];
  paymentMethods: PublicPaymentMethod[];
  settings: PublicSiteSettings;
  turnstileSiteKey: string;
}) {
  const { locale } = useLanguage();
  const router = useRouter();

  const [loaded, setLoaded] = React.useState(false);
  const [templateSlug, setTemplateSlug] = React.useState(templates[0]?.slug ?? "fashion-clothing");
  const [packageSlug, setPackageSlug] = React.useState(
    packages.find((p) => p.is_highlighted)?.slug ?? packages[0]?.slug ?? "starter"
  );
  const [featureSlugs, setFeatureSlugs] = React.useState<string[]>([]);
  const [customizerConfig, setCustomizerConfig] = React.useState<Partial<CustomizerState>>({});

  // Contact & Domain fields
  const [customerName, setCustomerName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [sameWhatsapp, setSameWhatsapp] = React.useState(true);
  const [whatsapp, setWhatsapp] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [district, setDistrict] = React.useState("ঢাকা");
  const [preferredContactTime, setPreferredContactTime] = React.useState("যেকোনো সময় (সকাল ১০টা–রাত ৮টা)");
  const [businessName, setBusinessName] = React.useState("");
  const [domainChoice, setDomainChoice] = React.useState<"has_domain" | "need_domain">("need_domain");
  const [domainName, setDomainName] = React.useState("");
  const [domainSuggestions, setDomainSuggestions] = React.useState(["", "", ""]);
  const [customerNotes, setCustomerNotes] = React.useState("");

  // Payment fields
  const [payLater, setPayLater] = React.useState(false);
  const [paymentMethodSlug, setPaymentMethodSlug] = React.useState(paymentMethods[0]?.slug ?? "bkash");
  const [senderNumber, setSenderNumber] = React.useState("");
  const [trxid, setTrxid] = React.useState("");
  const [paidAmount, setPaidAmount] = React.useState(0);
  const [paymentScreenshotPath, setPaymentScreenshotPath] = React.useState("");
  const [uploadingProof, setUploadingProof] = React.useState(false);
  const [agreedToTerms, setAgreedToTerms] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [toast, setToast] = React.useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });

  const idempotencyKeyRef = React.useRef<string>("");
  const initiatedRef = React.useRef(false);
  const paymentTrackedRef = React.useRef(false);

  React.useEffect(() => {
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `ord-${Date.now()}-${Math.random()}`;

    try {
      const activeSlug = window.localStorage.getItem("forma_active_draft_slug");
      const selectionRaw = window.localStorage.getItem("forma_order_selection");
      let targetSlug = activeSlug || templates[0]?.slug || "fashion-clothing";

      if (selectionRaw) {
        const sel = JSON.parse(selectionRaw) as {
          templateSlug?: string;
          packageSlug?: string;
          featureSlugs?: string[];
        };
        if (sel.templateSlug) targetSlug = sel.templateSlug;
        if (sel.packageSlug) setPackageSlug(sel.packageSlug);
        if (Array.isArray(sel.featureSlugs)) setFeatureSlugs(sel.featureSlugs);
      }

      setTemplateSlug(targetSlug);
      const customizerRaw = window.localStorage.getItem(`forma_customizer_${targetSlug}`);
      if (customizerRaw) {
        const cfg = JSON.parse(customizerRaw) as CustomizerState;
        setCustomizerConfig(cfg);
        if (cfg.shopName) setBusinessName(cfg.shopName);
        if (cfg.whatsappNumber) {
          setPhone(cfg.whatsappNumber);
          setWhatsapp(cfg.whatsappNumber);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, [templates]);

  const template = templates.find((t) => t.slug === templateSlug) ?? templates[0];
  const selectedPackage = packages.find((p) => p.slug === packageSlug) ?? packages[0];
  const activePaymentMethod =
    paymentMethods.find((m) => m.slug === paymentMethodSlug) ?? paymentMethods[0];

  const selectedFeatureIds = React.useMemo(() => {
    const slugSet = new Set(featureSlugs);
    return features.filter((f) => slugSet.has(f.slug)).map((f) => f.id);
  }, [features, featureSlugs]);

  const breakdown = React.useMemo(
    () =>
      selectedPackage
        ? calculateOrderPricing({
            selectedPackage,
            selectedFeatureIds,
            allFeatures: features,
            advancePercent: settings.advancePercent,
          })
        : {
            packagePrice: 0,
            addonsTotal: 0,
            discountTotal: 0,
            total: 0,
            advancePercent: settings.advancePercent,
            advanceAmount: 0,
            remainingAmount: 0,
            chargedFeatureIds: [],
          },
    [selectedPackage, selectedFeatureIds, features, settings.advancePercent]
  );

  React.useEffect(() => {
    if (breakdown.advanceAmount > 0 && paidAmount === 0) {
      setPaidAmount(breakdown.advanceAmount);
    }
    if (loaded && !initiatedRef.current && breakdown.total > 0) {
      initiatedRef.current = true;
      trackMetaEvent("InitiateCheckout", { value: breakdown.total, currency: "BDT" });
      trackGaEvent("begin_checkout", { value: breakdown.total, currency: "BDT" });
    }
  }, [breakdown.advanceAmount, breakdown.total, loaded, paidAmount]);

  React.useEffect(() => {
    if (!paymentTrackedRef.current && (trxid.trim().length >= 4 || payLater)) {
      paymentTrackedRef.current = true;
      trackMetaEvent("AddPaymentInfo", {
        value: breakdown.advanceAmount,
        currency: "BDT",
      });
      trackGaEvent("add_payment_info", {
        value: breakdown.advanceAmount,
        currency: "BDT",
        payment_type: payLater ? "pay_later" : paymentMethodSlug,
      });
    }
  }, [trxid, payLater, breakdown.advanceAmount, paymentMethodSlug]);

  React.useEffect(() => {
    if (!turnstileSiteKey) return;
    const win = window as unknown as {
      onFormaTurnstile?: (token: string) => void;
    };
    win.onFormaTurnstile = (token: string) => setTurnstileToken(token);
  }, [turnstileSiteKey]);

  const copyAccountNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
      setToast({
        open: true,
        message: locale === "bn" ? "নম্বর কপি হয়েছে" : "Number copied",
      });
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleProofUpload = async (file: File) => {
    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/payment-proof", { method: "POST", body: formData });
      const data = (await res.json()) as { error?: string; storagePath?: string };
      if (!res.ok || !data.storagePath) {
        setErrorMsg(data.error ?? "Screenshot upload failed");
        return;
      }
      setPaymentScreenshotPath(data.storagePath);
      setToast({
        open: true,
        message: locale === "bn" ? "পেমেন্ট স্ক্রিনশট আপলোড হয়েছে" : "Screenshot uploaded",
      });
    } catch {
      setErrorMsg("Upload failed");
    } finally {
      setUploadingProof(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg("");

    let tracking: Record<string, string> = {};
    try {
      const rawTrack = window.localStorage.getItem("forma_utm_tracking");
      if (rawTrack) tracking = JSON.parse(rawTrack) as Record<string, string>;
    } catch {
      // Ignore
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKeyRef.current,
          draftToken: customizerConfig.draftToken ?? "",
          templateSlug: template.slug,
          packageSlug: selectedPackage.slug,
          featureSlugs,
          config: customizerConfig,
          customerName,
          phone,
          whatsapp: sameWhatsapp ? phone : whatsapp,
          email,
          district,
          preferredContactTime,
          businessName,
          businessType: customizerConfig.businessType || template.shop_type,
          domainChoice,
          domainName,
          domainSuggestions,
          payLater,
          paymentMethodSlug,
          senderNumber,
          trxid,
          paidAmount,
          paymentScreenshotPath,
          customerNotes,
          agreedToTerms,
          turnstileToken,
          tracking,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderCode?: string;
        trackToken?: string;
        total?: number;
        eventId?: string;
      };

      if (!res.ok || !data.orderCode) {
        setErrorMsg(data.error ?? "Order submission failed");
        return;
      }

      const evId = data.eventId ?? idempotencyKeyRef.current;
      const orderVal = data.total ?? breakdown.total;
      trackMetaEvent(
        "Purchase",
        { value: orderVal, currency: "BDT", order_id: data.orderCode },
        evId
      );
      trackMetaEvent(
        "Lead",
        { value: orderVal, currency: "BDT", order_id: data.orderCode },
        `${evId}_lead`
      );
      trackGaEvent("purchase", {
        transaction_id: data.orderCode,
        value: orderVal,
        currency: "BDT",
      });
      trackGaEvent("generate_lead", {
        value: orderVal,
        currency: "BDT",
      });

      router.push(
        `/order/${encodeURIComponent(data.orderCode)}?t=${encodeURIComponent(data.trackToken ?? "")}`
      );
    } catch {
      setErrorMsg(locale === "bn" ? "নেটওয়ার্ক সমস্যা হয়েছে" : "Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!loaded || !template || !selectedPackage) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-14">
        <EmptyState
          title={locale === "bn" ? "অর্ডার লোড হচ্ছে..." : "Loading your order..."}
          action={
            <Link href="/templates" className="text-sm font-bold text-[#E8590C]">
              {locale === "bn" ? "টেমপ্লেট দেখুন" : "Browse templates"}
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-32 space-y-6">
      <div className="space-y-1.5">
        <Badge variant="orange">{locale === "bn" ? "চূড়ান্ত ধাপ" : "Final step"}</Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
          {locale === "bn" ? "অর্ডার তথ্য ও অগ্রিম পেমেন্ট" : "Contact details & advance payment"}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contact Details */}
          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#121829]">
              {locale === "bn" ? "১. যোগাযোগের তথ্য" : "1. Contact information"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={locale === "bn" ? "আপনার পূর্ণ নাম *" : "Full name *"}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <Input
                label={locale === "bn" ? "দোকান / ব্যবসার নাম *" : "Business name *"}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
              <Input
                label={locale === "bn" ? "মোবাইল নম্বর (০১XXXXXXXXX) *" : "Phone (01XXXXXXXXX) *"}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <div className="space-y-1.5">
                <Input
                  label={locale === "bn" ? "হোয়াটসঅ্যাপ নম্বর *" : "WhatsApp number *"}
                  type="tel"
                  inputMode="tel"
                  placeholder="01XXXXXXXXX"
                  value={sameWhatsapp ? phone : whatsapp}
                  disabled={sameWhatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                />
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6175] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameWhatsapp}
                    onChange={(e) => setSameWhatsapp(e.target.checked)}
                    className="h-4 w-4 accent-[#E8590C]"
                  />
                  <span>{locale === "bn" ? "ফোন নম্বরের সাথে একই" : "Same as phone"}</span>
                </label>
              </div>
              <Input
                label={locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label={locale === "bn" ? "জেলা *" : "District *"}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
              />
            </div>

            <Select
              label={locale === "bn" ? "কথা বলার সুবিধাজনক সময়" : "Preferred contact time"}
              value={preferredContactTime}
              onChange={(e) => setPreferredContactTime(e.target.value)}
              options={[
                { value: "সকাল ১০টা – দুপুর ২টা", label: locale === "bn" ? "সকাল ১০টা – দুপুর ২টা" : "10 AM – 2 PM" },
                { value: "দুপুর ২টা – বিকাল ৬টা", label: locale === "bn" ? "দুপুর ২টা – বিকাল ৬টা" : "2 PM – 6 PM" },
                { value: "সন্ধ্যা ৬টা – রাত ৯টা", label: locale === "bn" ? "সন্ধ্যা ৬টা – রাত ৯টা" : "6 PM – 9 PM" },
                { value: "যেকোনো সময়", label: locale === "bn" ? "যেকোনো সময়" : "Anytime" },
              ]}
            />
          </Card>

          {/* Domain */}
          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#121829]">
              {locale === "bn" ? "২. ডোমেইন (.com / .com.bd)" : "2. Domain name"}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDomainChoice("need_domain")}
                className={cn(
                  "min-h-[44px] rounded-xl border px-3 text-sm font-bold cursor-pointer",
                  domainChoice === "need_domain"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                {locale === "bn" ? "আমার নতুন ডোমেইন লাগবে" : "I need a domain"}
              </button>
              <button
                type="button"
                onClick={() => setDomainChoice("has_domain")}
                className={cn(
                  "min-h-[44px] rounded-xl border px-3 text-sm font-bold cursor-pointer",
                  domainChoice === "has_domain"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                {locale === "bn" ? "আমার ডোমেইন আছে" : "I have a domain"}
              </button>
            </div>

            {domainChoice === "has_domain" ? (
              <Input
                label={locale === "bn" ? "আপনার ডোমেইন নাম" : "Your existing domain"}
                placeholder="example.com"
                value={domainName}
                onChange={(e) => setDomainName(e.target.value)}
              />
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#5A6175]">
                  {locale === "bn"
                    ? "২–৩টি পছন্দের ডোমেইন নাম লিখুন (যেমন: myshopbd.com)"
                    : "Enter 2–3 preferred domain names"}
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {domainSuggestions.map((val, idx) => (
                    <Input
                      key={idx}
                      placeholder={`${idx + 1}. myshop.com`}
                      value={val}
                      onChange={(e) =>
                        setDomainSuggestions((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="order-notes" className="block text-sm font-semibold text-[#121829] mb-1.5">
                {locale === "bn" ? "অতিরিক্ত নোট (ঐচ্ছিক)" : "Extra notes (optional)"}
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-base text-[#121829]"
              />
            </div>
          </Card>

          {/* Payment Section */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#121829]">
                {locale === "bn"
                  ? `৩. অগ্রিম পেমেন্ট (${formatPrice(breakdown.advanceAmount, locale)})`
                  : `3. Advance payment (${formatPrice(breakdown.advanceAmount, locale)})`}
              </h2>
              {settings.payLaterEnabled ? (
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#E8590C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={payLater}
                    onChange={(e) => setPayLater(e.target.checked)}
                    className="h-4 w-4 accent-[#E8590C]"
                  />
                  <span>
                    {locale === "bn" ? "আমি কথা বলে পেমেন্ট করব" : "I'll pay after talking to you"}
                  </span>
                </label>
              ) : null}
            </div>

            {!payLater && activePaymentMethod ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethodSlug(method.slug)}
                      className={cn(
                        "min-h-[44px] inline-flex items-center gap-2 rounded-xl border px-4 text-sm font-bold cursor-pointer",
                        paymentMethodSlug === method.slug
                          ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                          : "border-[#d6d3cb] text-[#5A6175]"
                      )}
                    >
                      {method.logo_url ? (
                        <img src={method.logo_url} alt={method.name} className="h-5 w-auto" />
                      ) : null}
                      <span>{method.name}</span>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl bg-[#F5F3F0] p-4 space-y-2 border border-[#e5e2db]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#5A6175]">
                        {activePaymentMethod.name} ({activePaymentMethod.account_type})
                      </p>
                      <p className="text-lg font-extrabold text-[#121829]">
                        {activePaymentMethod.account_number}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyAccountNumber(activePaymentMethod.account_number)}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === "bn" ? "কপি" : "Copy"}</span>
                    </Button>
                  </div>
                  <p className="text-xs text-[#5A6175] leading-relaxed">
                    {locale === "bn"
                      ? activePaymentMethod.instructions_bn
                      : activePaymentMethod.instructions_en}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label={locale === "bn" ? "যে নম্বর থেকে পাঠিয়েছেন *" : "Sender number *"}
                    type="tel"
                    inputMode="tel"
                    placeholder="01XXXXXXXXX"
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    required={!payLater}
                  />
                  <Input
                    label={locale === "bn" ? "ট্রানজেকশন আইডি (TrxID) *" : "Transaction ID (TrxID) *"}
                    placeholder="e.g. BL74K92X"
                    value={trxid}
                    onChange={(e) => setTrxid(e.target.value)}
                    required={!payLater && activePaymentMethod.require_trxid}
                  />
                  <Input
                    label={locale === "bn" ? "পাঠানো টাকা (৳)" : "Amount sent (৳)"}
                    type="number"
                    min={0}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>

                <label className="min-h-[48px] flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#d6d3cb] px-4 py-2.5 cursor-pointer hover:bg-[#F5F3F0]">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#121829]">
                    <Upload className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
                    <span>
                      {uploadingProof
                        ? locale === "bn"
                          ? "আপলোড হচ্ছে..."
                          : "Uploading..."
                        : paymentScreenshotPath
                          ? locale === "bn"
                            ? "স্ক্রিনশট যুক্ত হয়েছে ✓"
                            : "Screenshot attached ✓"
                          : locale === "bn"
                            ? "পেমেন্ট স্ক্রিনশট আপলোড করুন (ঐচ্ছিক)"
                            : "Upload payment screenshot (optional)"}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleProofUpload(f);
                    }}
                  />
                </label>
              </div>
            ) : null}

            {turnstileSiteKey ? (
              <div
                className="cf-turnstile"
                data-sitekey={turnstileSiteKey}
                data-callback="onFormaTurnstile"
              />
            ) : null}

            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#121829] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 accent-[#E8590C]"
              />
              <span>
                {locale === "bn" ? (
                  <>
                    আমি Forma-এর{" "}
                    <Link href="/terms" target="_blank" className="underline text-[#E8590C]">
                      শর্তাবলি
                    </Link>{" "}
                    ও{" "}
                    <Link href="/refund" target="_blank" className="underline text-[#E8590C]">
                      রিফান্ড নীতি
                    </Link>{" "}
                    মেনে অর্ডার কনফার্ম করছি।
                  </>
                ) : (
                  <>
                    I agree to Forma&apos;s{" "}
                    <Link href="/terms" target="_blank" className="underline text-[#E8590C]">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/refund" target="_blank" className="underline text-[#E8590C]">
                      Refund Policy
                    </Link>
                    .
                  </>
                )}
              </span>
            </label>

            {errorMsg ? (
              <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-700" role="alert">
                {errorMsg}
              </p>
            ) : null}
          </Card>
        </div>

        {/* Right Review Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#121829]">
              {locale === "bn" ? "অর্ডার সারাংশ" : "Order review"}
            </h2>

            <div className="space-y-3 text-sm border-b border-[#e5e2db] pb-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#5A6175]">
                    {locale === "bn" ? "টেমপ্লেট" : "Template"}
                  </p>
                  <p className="font-bold text-[#121829]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </p>
                </div>
                <Link
                  href={`/customize/${template.slug}`}
                  className="text-xs font-bold text-[#E8590C] underline"
                >
                  {locale === "bn" ? "এডিট" : "Edit"}
                </Link>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#5A6175]">
                    {locale === "bn" ? "প্যাকেজ" : "Package"}
                  </p>
                  <p className="font-bold text-[#121829]">
                    {locale === "bn" ? selectedPackage.name_bn : selectedPackage.name_en} (
                    {formatNumber(selectedPackage.delivery_days, locale)}{" "}
                    {locale === "bn" ? "দিন" : "days"})
                  </p>
                </div>
                <Link
                  href={`/customize/${template.slug}/features`}
                  className="text-xs font-bold text-[#E8590C] underline"
                >
                  {locale === "bn" ? "এডিট" : "Edit"}
                </Link>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5A6175]">
                <span>{locale === "bn" ? "প্যাকেজ" : "Package"}</span>
                <span>{formatPrice(breakdown.packagePrice, locale)}</span>
              </div>
              <div className="flex justify-between text-[#5A6175]">
                <span>{locale === "bn" ? "অতিরিক্ত ফিচার" : "Add-ons"}</span>
                <span>{formatPrice(breakdown.addonsTotal, locale)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base text-[#121829] pt-2 border-t border-[#e5e2db]">
                <span>{locale === "bn" ? "মোট মূল্য" : "Total"}</span>
                <span>{formatPrice(breakdown.total, locale)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#E8590C]">
                <span>
                  {locale === "bn"
                    ? `এখন অগ্রিম (${formatNumber(breakdown.advancePercent, locale)}%)`
                    : `Advance now (${breakdown.advancePercent}%)`}
                </span>
                <span>{formatPrice(breakdown.advanceAmount, locale)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#5A6175]">
                <span>{locale === "bn" ? "ডেলিভারির পর বাকি" : "Due on delivery"}</span>
                <span>{formatPrice(breakdown.remainingAmount, locale)}</span>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
              <span>
                {submitting
                  ? locale === "bn"
                    ? "অর্ডার জমা হচ্ছে..."
                    : "Submitting order..."
                  : locale === "bn"
                    ? "অর্ডার কনফার্ম করুন"
                    : "Confirm & place order"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-2 text-xs text-[#5A6175] pt-1">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "সকল দাম সার্ভারে পুনরায় যাচাই করে নিশ্চিত করা হয়।"
                  : "All pricing is verified securely on our server."}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#d6d3cb] bg-white/95 backdrop-blur px-4 py-3 shadow-[0_-8px_24px_rgba(18,24,41,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#5A6175]">
              {locale === "bn" ? "অগ্রিম" : "Advance due"}
            </p>
            <PriceTag amount={breakdown.advanceAmount} locale={locale} size="md" />
          </div>
          <Button type="submit" variant="primary" disabled={submitting}>
            <span>
              {submitting
                ? locale === "bn"
                  ? "জমা হচ্ছে..."
                  : "Submitting..."
                : locale === "bn"
                  ? "অর্ডার কনফার্ম করুন"
                  : "Place order"}
            </span>
            <Check className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <Toast
        open={toast.open}
        message={toast.message}
        variant="success"
        onClose={() => setToast({ open: false, message: "" })}
      />
    </form>
  );
}

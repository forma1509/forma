"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  ShieldCheck,
  Tag,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, EmptyState, Input, PriceTag, Select, Toast } from "@/components/ui";
import { DomainChecker } from "./DomainChecker";
import type {
  PublicFeature,
  PublicPackage,
  PublicPaymentMethod,
  PublicTemplate,
} from "@/lib/catalog";

const DEFAULT_CHECKOUT_METHODS: PublicPaymentMethod[] = [
  {
    id: "pm-bkash",
    slug: "bkash",
    name: "bKash",
    logo_url: null,
    account_number: "01700-000000",
    account_type: "Personal",
    brand_color: "#E2136E",
    instructions_bn:
      'বিকাশ অ্যাপ থেকে "Send Money" সিলেক্ট করে উপরের নম্বরে অগ্রিম টাকা পাঠান, এরপর Next বাটনে চাপ দিয়ে আপনার নম্বর ও TrxID দিন।',
    instructions_en:
      "Open bKash app -> Send Money to the number above, tap Next, and submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 1,
  },
  {
    id: "pm-nagad",
    slug: "nagad",
    name: "Nagad",
    logo_url: null,
    account_number: "01700-000000",
    account_type: "Personal",
    brand_color: "#ED1C24",
    instructions_bn:
      'নগদ অ্যাপ থেকে "Send Money" করে Next বাটনে চাপ দিন এবং আপনার নগদ নম্বর ও TrxID লিখুন।',
    instructions_en:
      "Send Money via Nagad app to the number above, tap Next, and submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 2,
  },
  {
    id: "pm-rocket",
    slug: "rocket",
    name: "Rocket",
    logo_url: null,
    account_number: "01700-000000-0",
    account_type: "Personal",
    brand_color: "#8C3494",
    instructions_bn: "রকেট থেকে Send Money করে Next বাটনে চাপ দিয়ে TrxID ও আপনার নম্বর দিন।",
    instructions_en: "Send Money via Rocket, tap Next, and submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 3,
  },
];
import type { ClientProfileRow } from "@/lib/clientAuth";
import type { PublicSiteSettings } from "@/lib/settings";
import type { CustomizerState } from "@/customizer/types";
import { calculateOrderPricing, type CouponSpec, type CustomFeatureItem } from "@/lib/pricing";
import { formatNumber, formatPrice } from "@/i18n/format";
import { trackGaEvent, trackMetaEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function getMethodVisual(slug: string, brandColor?: string): {
  bgStyle: string;
  label: string;
  badgeText: string;
} {
  const s = slug.toLowerCase();
  if (s.includes("bkash")) {
    return {
      bgStyle: "linear-gradient(135deg, #E2136E 0%, #B80A56 100%)",
      label: "bKash",
      badgeText: "Official bKash Color",
    };
  }
  if (s.includes("nagad")) {
    return {
      bgStyle: "linear-gradient(135deg, #ED1C24 0%, #F7941D 100%)",
      label: "Nagad",
      badgeText: "Official Nagad Color",
    };
  }
  if (s.includes("rocket")) {
    return {
      bgStyle: "linear-gradient(135deg, #8C3494 0%, #5B1E61 100%)",
      label: "Rocket",
      badgeText: "DBBL Rocket",
    };
  }
  return {
    bgStyle: brandColor || "#121829",
    label: slug.toUpperCase(),
    badgeText: "Mobile Payment",
  };
}

export function OrderCheckoutView({
  templates,
  packages,
  features,
  paymentMethods: rawPaymentMethods,
  settings,
  turnstileSiteKey,
  clientProfile = null,
}: {
  templates: PublicTemplate[];
  packages: PublicPackage[];
  features: PublicFeature[];
  paymentMethods: PublicPaymentMethod[];
  settings: PublicSiteSettings;
  turnstileSiteKey: string;
  clientProfile?: ClientProfileRow | null;
}) {
  const { locale } = useLanguage();
  const router = useRouter();

  const paymentMethods =
    rawPaymentMethods.length > 0 ? rawPaymentMethods : DEFAULT_CHECKOUT_METHODS;

  const [loaded, setLoaded] = React.useState(false);
  const [templateSlug, setTemplateSlug] = React.useState(templates[0]?.slug ?? "fashion-clothing");
  const [packageSlug, setPackageSlug] = React.useState(
    packages.find((p) => p.is_highlighted)?.slug ?? packages[0]?.slug ?? "pro"
  );
  const [featureSlugs, setFeatureSlugs] = React.useState<string[]>([]);
  const [customFeatures, setCustomFeatures] = React.useState<CustomFeatureItem[]>([]);
  const [customizerConfig, setCustomizerConfig] = React.useState<Partial<CustomizerState>>({});

  // Contact & Domain fields (pre-filled from signed-in client profile if available)
  const [customerName, setCustomerName] = React.useState(clientProfile?.full_name ?? "");
  const [phone, setPhone] = React.useState(clientProfile?.phone ?? "");
  const [sameWhatsapp, setSameWhatsapp] = React.useState(true);
  const [whatsapp, setWhatsapp] = React.useState(clientProfile?.whatsapp ?? "");
  const [email, setEmail] = React.useState(clientProfile?.email ?? "");
  const [district, setDistrict] = React.useState(clientProfile?.district || "ঢাকা");
  const [preferredContactTime, setPreferredContactTime] = React.useState("যেকোনো সময়");
  const [businessName, setBusinessName] = React.useState(clientProfile?.business_name ?? "");
  const [domainChoice, setDomainChoice] = React.useState<"has_domain" | "need_domain">("need_domain");
  const [domainName, setDomainName] = React.useState("");
  const [domainSuggestions, setDomainSuggestions] = React.useState(["", "", ""]);
  const [customerNotes, setCustomerNotes] = React.useState("");

  // Coupon state
  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<CouponSpec | null>(null);
  const [couponMsg, setCouponMsg] = React.useState("");
  const [validatingCoupon, setValidatingCoupon] = React.useState(false);

  // Payment & Branded Top-Up Modal state
  const [payLater, setPayLater] = React.useState(false);
  const [paymentMethodSlug, setPaymentMethodSlug] = React.useState(paymentMethods[0]?.slug ?? "bkash");
  const [topupModalOpen, setTopupModalOpen] = React.useState(false);
  const [topupStep, setTopupStep] = React.useState<1 | 2>(1);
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
          customFeatures?: CustomFeatureItem[];
          domainChoice?: "has_domain" | "need_domain";
        };
        if (sel.templateSlug) targetSlug = sel.templateSlug;
        if (sel.packageSlug) setPackageSlug(sel.packageSlug);
        if (Array.isArray(sel.featureSlugs)) setFeatureSlugs(sel.featureSlugs);
        if (Array.isArray(sel.customFeatures)) setCustomFeatures(sel.customFeatures);
        if (sel.domainChoice === "has_domain" || sel.domainChoice === "need_domain") {
          setDomainChoice(sel.domainChoice);
        }
      }

      const preferredDomain = window.localStorage.getItem("forma_preferred_domain");
      if (preferredDomain) {
        setDomainChoice("need_domain");
        setDomainSuggestions((prev) => [preferredDomain, prev[1] ?? "", prev[2] ?? ""]);
      }

      setTemplateSlug(targetSlug);
      const customizerRaw = window.localStorage.getItem(`forma_customizer_${targetSlug}`);
      if (customizerRaw) {
        const cfg = JSON.parse(customizerRaw) as CustomizerState;
        setCustomizerConfig(cfg);
        if (cfg.shopName && !businessName) setBusinessName(cfg.shopName);
        if (cfg.whatsappNumber && !phone) {
          setPhone(cfg.whatsappNumber);
          setWhatsapp(cfg.whatsappNumber);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, [templates, businessName, phone]);

  const template = templates.find((t) => t.slug === templateSlug) ?? templates[0];
  const selectedPackage = packages.find((p) => p.slug === packageSlug) ?? packages[0];
  const activePaymentMethod =
    paymentMethods.find((m) => m.slug === paymentMethodSlug) ?? paymentMethods[0];
  const activeVisual = getMethodVisual(
    activePaymentMethod?.slug ?? "bkash",
    activePaymentMethod?.brand_color
  );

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
            customFeaturesCount: customFeatures.length,
            domainChoice,
            coupon: appliedCoupon,
            advancePercent: settings.advancePercent,
          })
        : {
            packagePrice: 0,
            domainFee: 0,
            catalogAddonsTotal: 0,
            customFeaturesTotal: 0,
            addonsTotal: 0,
            discountTotal: 0,
            total: 0,
            advancePercent: settings.advancePercent,
            advanceAmount: 0,
            remainingAmount: 0,
            includedFeatureLimit: 20,
            customFeatureLimit: 0,
            usedCatalogCount: 0,
            excessCatalogCount: 0,
            usedCustomCount: 0,
            excessCustomCount: 0,
            chargedFeatureIds: [],
          },
    [
      selectedPackage,
      selectedFeatureIds,
      features,
      customFeatures.length,
      domainChoice,
      appliedCoupon,
      settings.advancePercent,
    ]
  );

  React.useEffect(() => {
    if (breakdown.advanceAmount > 0) {
      setPaidAmount(breakdown.advanceAmount);
    }
    if (loaded && !initiatedRef.current && breakdown.total > 0) {
      initiatedRef.current = true;
      trackMetaEvent("InitiateCheckout", { value: breakdown.total, currency: "BDT" });
      trackGaEvent("begin_checkout", { value: breakdown.total, currency: "BDT" });
    }
  }, [breakdown.advanceAmount, breakdown.total, loaded]);

  React.useEffect(() => {
    if (!paymentTrackedRef.current && (trxid.trim().length >= 4 || payLater)) {
      paymentTrackedRef.current = true;
      trackMetaEvent("AddPaymentInfo", { value: breakdown.advanceAmount, currency: "BDT" });
      trackGaEvent("add_payment_info", {
        value: breakdown.advanceAmount,
        currency: "BDT",
        payment_type: payLater ? "pay_later" : paymentMethodSlug,
      });
    }
  }, [trxid, payLater, breakdown.advanceAmount, paymentMethodSlug]);

  React.useEffect(() => {
    if (!turnstileSiteKey) return;
    const win = window as unknown as { onFormaTurnstile?: (token: string) => void };
    win.onFormaTurnstile = (token: string) => setTurnstileToken(token);
  }, [turnstileSiteKey]);

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast({ open: true, message: label });
    } catch {
      // Ignore clipboard failures
    }
  };

  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setValidatingCoupon(true);
    setCouponMsg("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { valid?: boolean; coupon?: CouponSpec; error?: string };
      if (!res.ok || !data.valid || !data.coupon) {
        setAppliedCoupon(null);
        setCouponMsg(data.error ?? "Invalid coupon code.");
        return;
      }
      setAppliedCoupon(data.coupon);
      setCouponMsg(
        locale === "bn"
          ? `কুপন ${data.coupon.code} সফলভাবে প্রয়োগ হয়েছে!`
          : `Coupon ${data.coupon.code} applied!`
      );
    } catch {
      setCouponMsg("Could not check coupon right now.");
    } finally {
      setValidatingCoupon(false);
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
        message: locale === "bn" ? "স্ক্রিনশট যুক্ত হয়েছে" : "Screenshot uploaded",
      });
    } catch {
      setErrorMsg("Upload failed");
    } finally {
      setUploadingProof(false);
    }
  };

  const openPaymentModal = (slug: string) => {
    setPayLater(false);
    setPaymentMethodSlug(slug);
    setTopupStep(1);
    setTopupModalOpen(true);
  };

  const submitOrderRequest = async () => {
    if (submitting) return;
    setErrorMsg("");

    if (!agreedToTerms) {
      setErrorMsg(locale === "bn" ? "অর্ডার করতে শর্তাবলিতে টিক দিন।" : "Please accept the Terms first.");
      return;
    }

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
          customFeatures,
          couponCode: appliedCoupon?.code ?? "",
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
          paymentMethodSlug: payLater ? "" : activePaymentMethod?.slug ?? "bkash",
          senderNumber: payLater ? "" : senderNumber,
          trxid: payLater ? "" : trxid,
          paidAmount: payLater ? 0 : paidAmount,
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
        setErrorMsg(data.error ?? "অর্ডার সাবমিট করা যায়নি। অনুগ্রহ করে সব তথ্য দেখুন।");
        return;
      }

      setTopupModalOpen(false);
      trackMetaEvent(
        "Purchase",
        { value: data.total ?? breakdown.total, currency: "BDT", order_id: data.orderCode },
        data.eventId
      );
      trackGaEvent("purchase", {
        transaction_id: data.orderCode,
        value: data.total ?? breakdown.total,
        currency: "BDT",
      });

      router.push(
        `/order/${encodeURIComponent(data.orderCode)}?t=${encodeURIComponent(data.trackToken ?? "")}`
      );
    } catch {
      setErrorMsg("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  if (!template || !selectedPackage) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          title="No template selected"
          description="Choose a template first to configure your store."
          action={
            <Link
              href="/templates"
              className="min-h-[44px] inline-flex items-center rounded-xl bg-[#E8590C] px-5 text-sm font-bold text-white"
            >
              Browse templates
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!payLater && (!trxid.trim() || !senderNumber.trim())) {
          openPaymentModal(paymentMethodSlug);
          return;
        }
        submitOrderRequest();
      }}
      className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-32 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <Badge variant="orange">{locale === "bn" ? "অর্ডার চেকআউট" : "Order Checkout"}</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829]">
            {locale === "bn"
              ? "ব্যবসার তথ্য, ডোমেইন ও পেমেন্ট সম্পন্ন করুন"
              : "Business details, domain & payment"}
          </h1>
        </div>
        {!clientProfile ? (
          <Link
            href="/login?next=/order"
            className="text-xs font-bold text-[#E8590C] underline hover:text-[#b84406]"
          >
            {locale === "bn"
              ? "ক্লায়েন্ট প্রোফাইল আছে? লগইন করুন →"
              : "Have a client profile? Sign in →"}
          </Link>
        ) : (
          <Badge variant="success">Signed in as {clientProfile.full_name}</Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Package & Contact */}
          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#121829]">
              {locale === "bn" ? "১. আপনার পরিচয় ও প্যাকেজ" : "1. Contact details & package"}
            </h2>

            <div className="grid gap-2 sm:grid-cols-3">
              {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setPackageSlug(pkg.slug)}
                  className={cn(
                    "rounded-xl border p-3 text-left cursor-pointer transition-all",
                    packageSlug === pkg.slug
                      ? "border-2 border-[#E8590C] bg-[#E8590C]/5"
                      : "border-[#d6d3cb] bg-white hover:bg-[#faf9f6]"
                  )}
                >
                  <p className="text-xs font-extrabold text-[#121829]">
                    {locale === "bn" ? pkg.name_bn : pkg.name_en}
                  </p>
                  <p className="text-sm font-black font-mono text-[#E8590C]">
                    {formatPrice(pkg.price, locale)}
                  </p>
                  <p className="text-[10px] text-[#5A6175] mt-0.5">
                    {pkg.includes_domain
                      ? `Domain + ${pkg.after_service_months}m Service`
                      : `+৳${pkg.domain_addon_price} Domain`}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={locale === "bn" ? "আপনার নাম *" : "Your name *"}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <Input
                label={locale === "bn" ? "দোকান বা ব্যবসার নাম *" : "Shop / business name *"}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
              <Input
                label={locale === "bn" ? "মোবাইল নম্বর *" : "Phone number *"}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <div className="space-y-1.5">
                <Input
                  label="WhatsApp *"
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

          {/* 2. Domain & Coupon Code */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#121829]">
                {locale === "bn" ? "২. ডোমেইন ও ডিসকাউন্ট কুপন" : "2. Domain & Discount Coupon"}
              </h2>
              {selectedPackage.includes_domain ? (
                <Badge variant="success">
                  {locale === "bn" ? "ডোমেইন প্যাকেজেই ফ্রি" : "Domain Included Free"}
                </Badge>
              ) : (
                <Badge variant="orange">
                  {domainChoice === "need_domain"
                    ? `+${formatPrice(selectedPackage.domain_addon_price, locale)} Domain`
                    : locale === "bn"
                      ? "ডোমেইন ছাড়া"
                      : "Without Domain"}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDomainChoice("need_domain")}
                className={cn(
                  "min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-bold cursor-pointer",
                  domainChoice === "need_domain"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                <div>
                  {locale === "bn" ? "আমার নতুন ডোমেইন লাগবে" : "I need a custom domain"}
                </div>
                <div className="text-[11px] font-mono text-[#E8590C]">
                  {selectedPackage.includes_domain
                    ? "Free (Included)"
                    : `+${formatPrice(selectedPackage.domain_addon_price, locale)}`}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDomainChoice("has_domain")}
                className={cn(
                  "min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-bold cursor-pointer",
                  domainChoice === "has_domain"
                    ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                    : "border-[#d6d3cb] text-[#5A6175]"
                )}
              >
                <div>
                  {locale === "bn" ? "ডোমেইন আছে / এখন লাগবে না" : "Have domain / No domain"}
                </div>
                <div className="text-[11px] font-mono text-emerald-700">৳0</div>
              </button>
            </div>

            {domainChoice === "has_domain" ? (
              <Input
                label={locale === "bn" ? "আপনার ডোমেইন নাম (যদি থাকে)" : "Existing domain (if any)"}
                placeholder="example.com"
                value={domainName}
                onChange={(e) => setDomainName(e.target.value)}
              />
            ) : (
              <div className="space-y-3">
                <DomainChecker
                  variant="compact"
                  initialQuery={businessName || domainSuggestions[0]}
                  selectedDomain={domainSuggestions[0]}
                  onSelectDomain={(picked) => {
                    setDomainChoice("need_domain");
                    setDomainSuggestions((prev) => [picked, prev[1] ?? "", prev[2] ?? ""]);
                  }}
                />
                <p className="text-xs text-[#5A6175]">
                  {locale === "bn"
                    ? "২–৩টি পছন্দের ডোমেইন নাম লিখুন (যেমন: myshopbd.com)"
                    : "Share 2–3 preferred domain names (.com / .com.bd)"}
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

            {/* Domain / Order Coupon Box */}
            <div className="rounded-xl bg-[#faf9f6] border border-[#e5e2db] p-3.5 space-y-2">
              <label
                htmlFor="coupon-input"
                className="flex items-center gap-1.5 text-xs font-extrabold text-[#121829]"
              >
                <Tag className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
                <span>
                  {locale === "bn"
                    ? "ডোমেইন / অর্ডার ডিসকাউন্ট কুপন কোড"
                    : "Domain / Order Discount Coupon Code"}
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="DOMAIN500 / FORMA10"
                  className="min-h-[40px] flex-1 rounded-xl border border-[#d6d3cb] bg-white px-3 text-sm font-mono uppercase text-[#121829]"
                />
                <Button
                  type="button"
                  variant="dark"
                  size="sm"
                  onClick={applyCoupon}
                  disabled={validatingCoupon}
                >
                  {validatingCoupon ? "..." : locale === "bn" ? "প্রয়োগ" : "Apply"}
                </Button>
              </div>
              {couponMsg ? (
                <p
                  className={cn(
                    "text-xs font-bold",
                    appliedCoupon ? "text-emerald-700" : "text-red-600"
                  )}
                >
                  {couponMsg}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="order-notes" className="block text-sm font-semibold text-[#121829] mb-1.5">
                {locale === "bn" ? "অতিরিক্ত নোট (ঐচ্ছিক)" : "Extra notes (optional)"}
              </label>
              <textarea
                id="order-notes"
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-base text-[#121829]"
              />
            </div>
          </Card>

          {/* 3. Prominent Branded Payment Selector */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#121829] flex items-center gap-2">
                <Wallet className="h-5 w-5 text-[#E8590C]" aria-hidden="true" />
                <span>
                  {locale === "bn"
                    ? `৩. অগ্রিম পেমেন্ট (${formatPrice(breakdown.advanceAmount, locale)})`
                    : `3. Select Payment Method (${formatPrice(breakdown.advanceAmount, locale)})`}
                </span>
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
                    {locale === "bn" ? "কথা বলে পেমেন্ট করব" : "Pay after discussion"}
                  </span>
                </label>
              ) : null}
            </div>

            {!payLater ? (
              <div className="space-y-3">
                <p className="text-xs text-[#5A6175]">
                  {locale === "bn"
                    ? "নিচের bKash বা Nagad কার্ডে ক্লিক করলে নম্বর ও টাকা কপি করার টপ-আপ প্যানেল ওপেন হবে:"
                    : "Select bKash or Nagad below to open the payment top-up card, copy number & amount, and enter TrxID:"}
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  {paymentMethods.map((method) => {
                    const visual = getMethodVisual(method.slug, method.brand_color);
                    const isSelected = paymentMethodSlug === method.slug;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => openPaymentModal(method.slug)}
                        style={{ background: visual.bgStyle }}
                        className={cn(
                          "rounded-2xl p-4 text-left text-white transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]",
                          isSelected && "ring-4 ring-[#121829]"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-base font-extrabold">{method.name}</span>
                          {isSelected ? (
                            <span className="h-5 w-5 rounded-full bg-white text-[#121829] flex items-center justify-center">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[11px] text-white/85 mt-1">{method.account_type}</p>
                        <p className="mt-2 text-xs font-bold underline">
                          {locale === "bn" ? "পেমেন্ট করুন →" : "Pay Now →"}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {trxid ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-extrabold text-emerald-900">
                        {activePaymentMethod?.name} TrxID: <span className="font-mono">{trxid}</span>
                      </p>
                      <p className="text-emerald-800">
                        Sender: {senderNumber} · Amount: {formatPrice(paidAmount, locale)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openPaymentModal(paymentMethodSlug)}
                    >
                      Edit
                    </Button>
                  </div>
                ) : null}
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
              {locale === "bn" ? "অর্ডার সারাংশ" : "Order summary"}
            </h2>

            <div className="space-y-2.5 text-sm border-b border-[#e5e2db] pb-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#5A6175]">{locale === "bn" ? "টেমপ্লেট" : "Template"}</p>
                  <p className="font-bold text-[#121829]">
                    {locale === "bn" ? template.name_bn : template.name_en}
                  </p>
                </div>
                <Link href={`/customize/${template.slug}`} className="text-xs font-bold text-[#E8590C] underline">
                  {locale === "bn" ? "এডিট" : "Edit"}
                </Link>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#5A6175]">{locale === "bn" ? "প্যাকেজ" : "Package"}</p>
                  <p className="font-bold text-[#121829]">
                    {locale === "bn" ? selectedPackage.name_bn : selectedPackage.name_en} (
                    {selectedPackage.included_feature_limit} features)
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
                <span>{locale === "bn" ? "প্যাকেজ মূল্য" : "Package base"}</span>
                <span>{formatPrice(breakdown.packagePrice, locale)}</span>
              </div>
              <div className="flex justify-between text-[#5A6175]">
                <span>{locale === "bn" ? "ডোমেইন ফি" : "Domain fee"}</span>
                <span>
                  {breakdown.domainFee > 0
                    ? formatPrice(breakdown.domainFee, locale)
                    : selectedPackage.includes_domain
                      ? "Included"
                      : "৳0"}
                </span>
              </div>
              <div className="flex justify-between text-[#5A6175]">
                <span>
                  {locale === "bn"
                    ? `বাড়তি ফিচার (${breakdown.excessCatalogCount + breakdown.excessCustomCount}টি)`
                    : `Extra features (${breakdown.excessCatalogCount + breakdown.excessCustomCount})`}
                </span>
                <span>{formatPrice(breakdown.addonsTotal, locale)}</span>
              </div>
              {breakdown.discountTotal > 0 ? (
                <div className="flex justify-between font-bold text-emerald-700">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{formatPrice(breakdown.discountTotal, locale)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-extrabold text-base text-[#121829] pt-2 border-t border-[#e5e2db]">
                <span>{locale === "bn" ? "মোট মূল্য" : "Total"}</span>
                <span>{formatPrice(breakdown.total, locale)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#E8590C]">
                <span>
                  {locale === "bn"
                    ? `এখন অগ্রিম (${formatNumber(breakdown.advancePercent, locale)}%)`
                    : `Advance due (${breakdown.advancePercent}%)`}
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
                  : !payLater && !trxid
                    ? locale === "bn"
                      ? `${activePaymentMethod?.name} পেমেন্ট ও কনফার্ম`
                      : `Pay with ${activePaymentMethod?.name} & Confirm`
                    : locale === "bn"
                      ? "অর্ডার কনফার্ম ও রিসিট নিন"
                      : "Confirm & Generate Receipt"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-2 text-xs text-[#5A6175] pt-1">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "পেমেন্টের পর স্বয়ংক্রিয় SMS যাচাই ও ইনস্ট্যান্ট রিসিট জেনারেট হবে।"
                  : "Instant receipt & automated SMS TrxID verification upon checkout."}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Branded 2-Step Top-Up Payment Modal (bKash Magenta / Nagad Orange-Red) */}
      {topupModalOpen && activePaymentMethod ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl overflow-hidden bg-white shadow-2xl animate-forma-enter">
            {/* Branded Logo-Color Header */}
            <div
              className="p-6 text-white space-y-3 relative"
              style={{ background: activeVisual.bgStyle }}
            >
              <button
                type="button"
                onClick={() => setTopupModalOpen(false)}
                aria-label="Close payment modal"
                className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-white text-[#121829] flex items-center justify-center font-black text-lg shadow-sm">
                  {activePaymentMethod.name.slice(0, 1)}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/85">
                    {activePaymentMethod.name} Payment ({activePaymentMethod.account_type})
                  </p>
                  <p className="text-xl font-extrabold">{businessName || "Forma Order"}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-black/20 p-3.5 flex items-center justify-between">
                <span className="text-xs text-white/85">
                  {locale === "bn" ? "পরিশোধযোগ্য অগ্রিম" : "Advance Payable"}
                </span>
                <span className="text-2xl font-black font-mono">
                  {formatPrice(breakdown.advanceAmount, locale)}
                </span>
              </div>
            </div>

            {topupStep === 1 ? (
              <div className="p-6 space-y-4">
                <div className="rounded-2xl border border-[#e5e2db] bg-[#faf9f6] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#5A6175]">
                        {activePaymentMethod.name} {activePaymentMethod.account_type} Number
                      </p>
                      <p className="text-xl font-black font-mono text-[#121829]">
                        {activePaymentMethod.account_number}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyText(
                          activePaymentMethod.account_number,
                          locale === "bn" ? "নম্বর কপি হয়েছে!" : "Number copied!"
                        )
                      }
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === "bn" ? "নম্বর কপি" : "Copy No."}</span>
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e5e2db]">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#5A6175]">
                        {locale === "bn" ? "সঠিক টাকার পরিমাণ" : "Exact Amount"}
                      </p>
                      <p className="text-lg font-black font-mono text-[#121829]">
                        ৳{breakdown.advanceAmount}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyText(
                          String(breakdown.advanceAmount),
                          locale === "bn" ? "টাকার পরিমাণ কপি হয়েছে!" : "Amount copied!"
                        )
                      }
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === "bn" ? "টাকা কপি" : "Copy Amt"}</span>
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-[#5A6175] leading-relaxed">
                  {locale === "bn"
                    ? activePaymentMethod.instructions_bn
                    : activePaymentMethod.instructions_en}
                </p>

                <button
                  type="button"
                  onClick={() => setTopupStep(2)}
                  style={{ background: activeVisual.bgStyle }}
                  className="w-full min-h-[48px] rounded-xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 cursor-pointer shadow-md hover:opacity-95"
                >
                  <span>{locale === "bn" ? "পরবর্তী (Next)" : "Next: Enter TrxID"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <Input
                  label={
                    locale === "bn"
                      ? `যে ${activePaymentMethod.name} নম্বর থেকে পাঠিয়েছেন *`
                      : `Your ${activePaymentMethod.name} Sender Number *`
                  }
                  type="tel"
                  inputMode="tel"
                  placeholder="01XXXXXXXXX"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  required
                />
                <Input
                  label={locale === "bn" ? "ট্রানজেকশন আইডি (TrxID) *" : "Transaction ID (TrxID) *"}
                  placeholder="e.g. BL74K92X"
                  value={trxid}
                  onChange={(e) => setTrxid(e.target.value.toUpperCase())}
                  required
                />
                <Input
                  label={locale === "bn" ? "পাঠানো টাকা (৳)" : "Amount Sent (৳)"}
                  type="number"
                  min={0}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                />

                <label className="min-h-[44px] flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#d6d3cb] px-3.5 py-2 cursor-pointer text-xs font-semibold text-[#121829]">
                  <span className="inline-flex items-center gap-2">
                    <Upload className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
                    <span>
                      {uploadingProof
                        ? "Uploading..."
                        : paymentScreenshotPath
                          ? "Screenshot attached ✓"
                          : locale === "bn"
                            ? "স্ক্রিনশট আপলোড (ঐচ্ছিক)"
                            : "Upload screenshot (optional)"}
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

                <div className="flex gap-2 pt-1">
                  <Button type="button" variant="outline" onClick={() => setTopupStep(1)}>
                    ← Back
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!senderNumber.trim() || !trxid.trim()) {
                        setErrorMsg(
                          locale === "bn"
                            ? "অনুগ্রহ করে নম্বর ও TrxID দিন।"
                            : "Please enter sender number and TrxID."
                        );
                        return;
                      }
                      setTopupModalOpen(false);
                      if (agreedToTerms && customerName.trim() && businessName.trim() && phone.trim()) {
                        submitOrderRequest();
                      } else {
                        setToast({
                          open: true,
                          message:
                            locale === "bn"
                              ? "TrxID যুক্ত হয়েছে! এবার নিচে অর্ডার কনফার্ম করুন।"
                              : "TrxID saved! Complete the agreement and confirm order.",
                        });
                      }
                    }}
                    style={{ background: activeVisual.bgStyle }}
                    className="flex-1 min-h-[46px] rounded-xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>
                      {agreedToTerms && customerName.trim() && businessName.trim()
                        ? locale === "bn"
                          ? "যাচাই ও অর্ডার কনফার্ম"
                          : "Verify & Place Order"
                        : locale === "bn"
                          ? "সেভ করুন ✓"
                          : "Save Payment Info ✓"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <Toast
        open={toast.open}
        message={toast.message}
        variant="success"
        onClose={() => setToast({ open: false, message: "" })}
      />
    </form>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Cloud,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input, PriceTag, Select, Stepper, Toast } from "@/components/ui";
import { TemplatePreview } from "@/templates/TemplatePreview";
import { DeviceFrame } from "@/templates/DeviceFrame";
import type { PublicFeature, PublicTemplate } from "@/lib/catalog";
import {
  ALL_HOME_SECTIONS,
  createInitialCustomizerState,
  FONT_PAIRS,
  getColorPresetsForType,
  type CustomizerState,
} from "./types";
import { formatNumber, formatPrice } from "@/i18n/format";
import { normalizeBdPhone } from "@/lib/schemas";
import { trackGaEvent, trackMetaEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const DRAFT_STORAGE_KEY_PREFIX = "forma_customizer_";

function getSectionLabel(key: string, locale: "bn" | "en"): string {
  const labels: Record<string, { bn: string; en: string }> = {
    featured: { bn: "জনপ্রিয় পণ্য", en: "Featured products" },
    categories: { bn: "ক্যাটাগরি", en: "Categories" },
    offers: { bn: "অফার ও ডেলিভারি ব্যানার", en: "Offers & delivery banner" },
    reviews: { bn: "ক্রেতা রিভিউ", en: "Customer reviews" },
    about: { bn: "আমাদের সম্পর্কে", en: "About section" },
    faq: { bn: "সাধারণ প্রশ্ন", en: "FAQ section" },
  };
  return labels[key]?.[locale] ?? key;
}

export function CustomizerWorkspace({
  template,
  features,
  initialOverrides,
}: {
  template: PublicTemplate;
  features: PublicFeature[];
  initialOverrides?: {
    shopName?: string;
    primaryColor?: string;
    accentColor?: string;
  };
}) {
  const { locale, dict } = useLanguage();
  const router = useRouter();

  const logoFeature = React.useMemo(
    () => features.find((f) => f.slug === "logo-design"),
    [features]
  );
  const logoAddonPrice = logoFeature?.addon_price ?? 500;

  const [step, setStep] = React.useState(0);
  const [viewport, setViewport] = React.useState<"desktop" | "phone">("desktop");
  const [state, setState] = React.useState<CustomizerState>(() =>
    createInitialCustomizerState(template, "draft-init")
  );
  const [undoStack, setUndoStack] = React.useState<CustomizerState[]>([]);
  const [cloudStatus, setCloudStatus] = React.useState<"local" | "saving" | "saved">("local");
  const [uploading, setUploading] = React.useState(false);
  const [toast, setToast] = React.useState<{
    open: boolean;
    message: string;
    variant: "success" | "error" | "info";
  }>({ open: false, message: "", variant: "info" });

  // Hydrate draft from localStorage on mount & fire CustomizeProduct event
  React.useEffect(() => {
    trackMetaEvent("CustomizeProduct", {
      content_name: template.slug,
      content_category: template.shop_type,
    });
    trackGaEvent("begin_customize", {
      template_slug: template.slug,
      template_category: template.shop_type,
    });
    const key = `${DRAFT_STORAGE_KEY_PREFIX}${template.slug}`;
    try {
      const savedRaw = window.localStorage.getItem(key);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as CustomizerState;
        if (parsed && parsed.templateSlug === template.slug) {
          setState({
            ...parsed,
            ...(initialOverrides?.shopName ? { shopName: initialOverrides.shopName } : {}),
            ...(initialOverrides?.primaryColor ? { primaryColor: initialOverrides.primaryColor } : {}),
            ...(initialOverrides?.accentColor ? { accentColor: initialOverrides.accentColor } : {}),
          });
          return;
        }
      }
      const token =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `draft-${Date.now()}`;
      const baseState = createInitialCustomizerState(template, token);
      setState({
        ...baseState,
        ...(initialOverrides?.shopName ? { shopName: initialOverrides.shopName } : {}),
        ...(initialOverrides?.primaryColor ? { primaryColor: initialOverrides.primaryColor } : {}),
        ...(initialOverrides?.accentColor ? { accentColor: initialOverrides.accentColor } : {}),
      });
    } catch {
      // Ignore storage errors
    }
  }, [template]);

  // Persist locally on every state change
  React.useEffect(() => {
    if (!state.draftToken || state.draftToken === "draft-init") return;
    try {
      window.localStorage.setItem(
        `${DRAFT_STORAGE_KEY_PREFIX}${template.slug}`,
        JSON.stringify(state)
      );
      window.localStorage.setItem("forma_active_draft_slug", template.slug);
    } catch {
      // Ignore storage quota errors
    }
  }, [state, template.slug]);

  // Debounced cloud draft sync once valid BD phone is given
  React.useEffect(() => {
    const normalizedPhone = normalizeBdPhone(state.whatsappNumber);
    if (!/^01[3-9]\d{8}$/.test(normalizedPhone) || state.draftToken === "draft-init") {
      return;
    }

    setCloudStatus("saving");
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/drafts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            draftToken: state.draftToken,
            templateId: template.id,
            phone: normalizedPhone,
            config: state,
            features: state.selectedFeatureSlugs,
          }),
        });
        if (res.ok) {
          setCloudStatus("saved");
        } else {
          setCloudStatus("local");
        }
      } catch {
        setCloudStatus("local");
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [state, template.id]);

  const updateState = React.useCallback(
    (updater: (prev: CustomizerState) => CustomizerState) => {
      setState((prev) => {
        const next = updater(prev);
        setUndoStack((stack) => [...stack.slice(-19), prev]);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setState(previous);
      return stack.slice(0, -1);
    });
  };

  const handleReset = () => {
    const fresh = createInitialCustomizerState(template, state.draftToken);
    setUndoStack((stack) => [...stack.slice(-19), state]);
    setState(fresh);
    setToast({
      open: true,
      message: locale === "bn" ? "টেমপ্লেট ডিফল্টে রিসেট হয়েছে" : "Reset to template default",
      variant: "info",
    });
  };

  const uploadFileToDraft = async (
    file: File,
    kind: "logo" | "hero" | "product"
  ): Promise<{ previewUrl: string; storagePath: string } | null> => {
    const maxBytes = kind === "logo" ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setToast({
        open: true,
        message:
          kind === "logo"
            ? locale === "bn"
              ? "লোগো ২ MB-এর কম হতে হবে"
              : "Logo must be under 2 MB"
            : locale === "bn"
              ? "ছবি ৫ MB-এর কম হতে হবে"
              : "Image must be under 5 MB",
        variant: "error",
      });
      return null;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      formData.append("draftToken", state.draftToken);

      const res = await fetch("/api/uploads/draft", { method: "POST", body: formData });
      const data = (await res.json()) as {
        error?: string;
        storagePath?: string;
        signedUrl?: string | null;
      };

      if (!res.ok || !data.storagePath) {
        setToast({
          open: true,
          message: data.error ?? "Upload failed",
          variant: "error",
        });
        return null;
      }

      const localPreview = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.readAsDataURL(file);
      });

      return {
        previewUrl: data.signedUrl || localPreview,
        storagePath: data.storagePath,
      };
    } catch {
      setToast({ open: true, message: "Upload error", variant: "error" });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const steps =
    locale === "bn"
      ? [
          { id: "info", label: "১. ব্যবসার তথ্য" },
          { id: "brand", label: "২. লোগো ও রঙ" },
          { id: "home", label: "৩. হোম পেজ" },
          { id: "products", label: "৪. পণ্য" },
          { id: "pages", label: "৫. পেজ ও নীতি" },
        ]
      : [
          { id: "info", label: "1. Business info" },
          { id: "brand", label: "2. Logo & brand" },
          { id: "home", label: "3. Home page" },
          { id: "products", label: "4. Products" },
          { id: "pages", label: "5. Pages & policy" },
        ];

  const colorPresets = getColorPresetsForType(template.shop_type);
  const runningTotal =
    template.base_price + (state.logoMode === "design_for_me" ? logoAddonPrice : 0);

  const toggleSection = (key: string) => {
    updateState((prev) => {
      const exists = prev.homeSections.includes(key);
      return {
        ...prev,
        homeSections: exists
          ? prev.homeSections.filter((s) => s !== key)
          : [...prev.homeSections, key],
      };
    });
  };

  const moveSection = (key: string, dir: -1 | 1) => {
    updateState((prev) => {
      const idx = prev.homeSections.indexOf(key);
      if (idx === -1) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.homeSections.length) return prev;
      const copy = [...prev.homeSections];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...prev, homeSections: copy };
    });
  };

  const togglePage = (pageKey: string) => {
    updateState((prev) => {
      const exists = prev.includedPages.includes(pageKey);
      return {
        ...prev,
        includedPages: exists
          ? prev.includedPages.filter((p) => p !== pageKey)
          : [...prev.includedPages, pageKey],
      };
    });
  };

  const addSampleProduct = () => {
    if (state.sampleProducts.length >= 10) return;
    updateState((prev) => ({
      ...prev,
      productsLaterOnWhatsapp: false,
      sampleProducts: [
        ...prev.sampleProducts,
        {
          id: `sp-${Date.now()}`,
          name: locale === "bn" ? "নতুন পণ্য" : "New product",
          price: 990,
        },
      ],
    }));
  };

  const handleContinueToFeatures = () => {
    try {
      window.localStorage.setItem(
        `${DRAFT_STORAGE_KEY_PREFIX}${template.slug}`,
        JSON.stringify(state)
      );
      window.localStorage.setItem("forma_active_draft_slug", template.slug);
    } catch {
      // Ignore
    }
    router.push(`/customize/${template.slug}/features`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-28 space-y-5">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="orange">
            {locale === "bn" ? template.name_bn : template.name_en}
          </Badge>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#121829]">
            {locale === "bn" ? "আপনার ওয়েবসাইট কাস্টমাইজ করুন" : "Customize your website"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#e5e2db] px-3 py-1.5 text-xs font-semibold text-[#5A6175]">
            <Cloud className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
            <span>
              {cloudStatus === "saved"
                ? locale === "bn"
                  ? "ড্রাফট সেভ হয়েছে"
                  : "Draft saved"
                : cloudStatus === "saving"
                  ? locale === "bn"
                    ? "সেভ হচ্ছে..."
                    : "Saving..."
                  : locale === "bn"
                    ? "অটো-সেভ চালু"
                    : "Auto-saved"}
            </span>
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "bn" ? "পূর্বাবস্থায়" : "Undo"}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "bn" ? "রিসেট" : "Reset"}</span>
          </Button>
        </div>
      </div>

      {/* Main split layout: Mobile = Preview Top + Stepper Sheet Below | Desktop = Stepper Left + Preview Right */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Live Preview (order-1 on mobile, order-2 on desktop) */}
        <div className="order-1 lg:order-2 lg:col-span-6 lg:sticky lg:top-20 min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#121829]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <span>{locale === "bn" ? "রিয়েল-টাইম লাইভ বিল্ড" : "Real-time live site preview"}</span>
            </span>
            <div className="inline-flex rounded-xl border border-[#d6d3cb] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewport("phone")}
                className={cn(
                  "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-bold cursor-pointer",
                  viewport === "phone" ? "bg-[#121829] text-white" : "text-[#5A6175]"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === "bn" ? "ফোন" : "Phone"}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={cn(
                  "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-bold cursor-pointer",
                  viewport === "desktop" ? "bg-[#121829] text-white" : "text-[#5A6175]"
                )}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === "bn" ? "ডেস্কটপ" : "Desktop"}</span>
              </button>
            </div>
          </div>

          <DeviceFrame
            mode={viewport === "phone" ? "phone" : "browser"}
            urlLabel={`${
              (state.shopName || template.slug.split("-")[0])
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "")
                .slice(0, 18) || "myshop"
            }.com.bd`}
          >
            <div className="p-2 bg-[#f5f3f0]">
              <TemplatePreview
                template={template}
                locale={locale}
                mode="interactive"
                viewport={viewport}
                shopTypeOverride={state.businessType}
                sampleProducts={
                  state.sampleProducts.length > 0
                    ? state.sampleProducts.map((p) => ({
                        name: p.name,
                        price: p.price,
                        imageUrl: p.imageUrl,
                      }))
                    : undefined
                }
                config={{
                  shopName: state.shopName,
                  tagline: state.tagline,
                  logoUrl: state.logoUrl,
                  primaryColor: state.primaryColor,
                  accentColor: state.accentColor,
                  fontPair: state.fontPair,
                  heroPreset: state.heroPreset,
                  heroImageUrl: state.heroImageUrl,
                  heroTitle: state.heroTitle,
                  heroSubtitle: state.heroSubtitle,
                  homeSections: state.homeSections,
                  categories: state.categories,
                  aboutText: state.aboutText,
                  policyText: state.policyText,
                  includedPages: state.includedPages,
                }}
              />
            </div>
          </DeviceFrame>
        </div>

        {/* Stepper Control Panel (order-2 on mobile, order-1 on desktop) */}
        <div className="order-2 lg:order-1 lg:col-span-6 min-w-0 space-y-4">
          <Stepper steps={steps} currentIndex={step} onStepClick={setStep} />

          <Card className="space-y-5">
            {/* Step 1: Business Info */}
            {step === 0 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#121829]">
                  {locale === "bn" ? "আপনার ব্যবসার তথ্য" : "Business details"}
                </h2>
                <div>
                  <Input
                    label={locale === "bn" ? "দোকান বা পেজের নাম" : "Shop or page name"}
                    placeholder={locale === "bn" ? "যেমন: মেঘলা বুটিক" : "e.g. Meghla Boutique"}
                    maxLength={60}
                    value={state.shopName}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, shopName: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.shopName.length} / 60
                  </p>
                </div>

                <div>
                  <Input
                    label={locale === "bn" ? "ছোট ট্যাগলাইন" : "Short tagline"}
                    placeholder={
                      locale === "bn"
                        ? "যেমন: হাতে বাছাই করা দেশি শাড়ি"
                        : "e.g. Handcrafted sarees & apparel"
                    }
                    maxLength={90}
                    value={state.tagline}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, tagline: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.tagline.length} / 90
                  </p>
                </div>

                <Select
                  label={locale === "bn" ? "ব্যবসার ধরন" : "Business type"}
                  value={state.businessType}
                  onChange={(e) =>
                    updateState((prev) => ({ ...prev, businessType: e.target.value }))
                  }
                  options={Object.entries(dict.templates.shopTypes).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                />

                <Input
                  label={locale === "bn" ? "হোয়াটসঅ্যাপ নম্বর" : "WhatsApp number"}
                  placeholder="01XXXXXXXXX"
                  type="tel"
                  inputMode="tel"
                  hint={
                    locale === "bn"
                      ? "নম্বর দিলে আপনার কাস্টমাইজেশন ড্রাফট ক্লাউডে সেভ হবে"
                      : "Entering your phone saves your draft automatically"
                  }
                  value={state.whatsappNumber}
                  onChange={(e) =>
                    updateState((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                  }
                />

                <Input
                  label={locale === "bn" ? "ফেসবুক পেজ লিংক" : "Facebook page link"}
                  placeholder="https://facebook.com/yourpage"
                  type="url"
                  value={state.facebookUrl}
                  onChange={(e) =>
                    updateState((prev) => ({ ...prev, facebookUrl: e.target.value }))
                  }
                />

                <div>
                  <Input
                    label={locale === "bn" ? "ঠিকানা" : "Address"}
                    placeholder={locale === "bn" ? "মিরপুর-১০, ঢাকা" : "Mirpur-10, Dhaka"}
                    maxLength={160}
                    value={state.address}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, address: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.address.length} / 160
                  </p>
                </div>

                <div>
                  <Input
                    label={locale === "bn" ? "ডেলিভারি এলাকা" : "Delivery areas"}
                    maxLength={120}
                    value={state.deliveryAreas}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, deliveryAreas: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.deliveryAreas.length} / 120
                  </p>
                </div>
              </div>
            ) : null}

            {/* Step 2: Logo & Brand */}
            {step === 1 ? (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-[#121829]">
                  {locale === "bn" ? "লোগো, রঙ ও ফন্ট" : "Logo, colors & fonts"}
                </h2>

                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn" ? "দোকানের লোগো" : "Shop logo"}
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label
                      className={cn(
                        "min-h-[52px] flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold cursor-pointer",
                        state.logoMode === "upload"
                          ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                          : "border-[#d6d3cb] bg-white text-[#121829]"
                      )}
                    >
                      <Upload className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
                      <span>
                        {uploading
                          ? dict.common.loading
                          : locale === "bn"
                            ? "লোগো আপলোড (PNG/JPG/SVG)"
                            : "Upload logo (max 2 MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml"
                        className="sr-only"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const uploaded = await uploadFileToDraft(f, "logo");
                          if (uploaded) {
                            updateState((prev) => ({
                              ...prev,
                              logoMode: "upload",
                              logoUrl: uploaded.previewUrl,
                              logoStoragePath: uploaded.storagePath,
                              selectedFeatureSlugs: prev.selectedFeatureSlugs.filter(
                                (s) => s !== "logo-design"
                              ),
                            }));
                          }
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => {
                          const nextMode =
                            prev.logoMode === "design_for_me" ? "none" : "design_for_me";
                          const nextSlugs =
                            nextMode === "design_for_me"
                              ? Array.from(new Set([...prev.selectedFeatureSlugs, "logo-design"]))
                              : prev.selectedFeatureSlugs.filter((s) => s !== "logo-design");
                          return {
                            ...prev,
                            logoMode: nextMode,
                            logoUrl: nextMode === "design_for_me" ? "" : prev.logoUrl,
                            selectedFeatureSlugs: nextSlugs,
                          };
                        })
                      }
                      className={cn(
                        "min-h-[52px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold cursor-pointer",
                        state.logoMode === "design_for_me"
                          ? "border-[#E8590C] bg-[#E8590C]/10 text-[#121829]"
                          : "border-[#d6d3cb] bg-white text-[#121829]"
                      )}
                    >
                      <span>
                        {locale === "bn"
                          ? "আমার লোগো নেই, তৈরি করে দিন"
                          : "No logo — design one for me"}
                      </span>
                      <Badge variant="orange">+{formatPrice(logoAddonPrice, locale)}</Badge>
                    </button>
                  </div>
                </div>

                {/* Color Presets */}
                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn" ? "রঙের থিম বেছে নিন" : "Brand color presets"}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {colorPresets.map((preset) => {
                      const active =
                        state.primaryColor === preset.primary &&
                        state.accentColor === preset.accent;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              primaryColor: preset.primary,
                              accentColor: preset.accent,
                            }))
                          }
                          className={cn(
                            "min-h-[44px] flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer",
                            active ? "border-[#E8590C] bg-[#E8590C]/10" : "border-[#d6d3cb]"
                          )}
                        >
                          <span className="flex gap-1">
                            <span
                              className="h-4 w-4 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.primary }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.accent }}
                            />
                          </span>
                          <span className="truncate">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <label className="flex items-center justify-between gap-2 rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
                      <span>{locale === "bn" ? "মেইন রঙ" : "Primary"}</span>
                      <input
                        type="color"
                        value={state.primaryColor}
                        onChange={(e) =>
                          updateState((prev) => ({ ...prev, primaryColor: e.target.value }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
                      <span>{locale === "bn" ? "বাটন/হাইলাইট" : "Accent"}</span>
                      <input
                        type="color"
                        value={state.accentColor}
                        onChange={(e) =>
                          updateState((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </label>
                  </div>
                </div>

                {/* Font Pairs */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn" ? "ফন্ট স্টাইল" : "Font pair"}
                  </p>
                  <div className="grid gap-2">
                    {FONT_PAIRS.map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => updateState((prev) => ({ ...prev, fontPair: fp.id }))}
                        className={cn(
                          "min-h-[48px] flex items-center justify-between rounded-xl border px-3.5 py-2 text-left cursor-pointer",
                          state.fontPair === fp.id
                            ? "border-[#E8590C] bg-[#E8590C]/10"
                            : "border-[#d6d3cb]"
                        )}
                      >
                        <div>
                          <p className="text-sm font-bold text-[#121829]">
                            {locale === "bn" ? fp.nameBn : fp.nameEn}
                          </p>
                          <p className="text-xs text-[#5A6175]">{fp.sample}</p>
                        </div>
                        {state.fontPair === fp.id ? (
                          <Check className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Step 3: Home Page */}
            {step === 2 ? (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-[#121829]">
                  {locale === "bn" ? "হোম পেজ ও ব্যানার" : "Home page & hero"}
                </h2>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn" ? "হিরো ব্যানার স্টাইল" : "Hero banner style"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          heroPreset: "solid",
                          heroImageUrl: "",
                        }))
                      }
                      className={cn(
                        "min-h-[40px] rounded-xl border px-3 text-xs font-bold cursor-pointer",
                        state.heroPreset === "solid"
                          ? "border-[#E8590C] bg-[#E8590C]/10"
                          : "border-[#d6d3cb]"
                      )}
                    >
                      {locale === "bn" ? "ক্লাসিক সলিড" : "Classic solid"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          heroPreset: "gradient-warm",
                          heroImageUrl: "",
                        }))
                      }
                      className={cn(
                        "min-h-[40px] rounded-xl border px-3 text-xs font-bold cursor-pointer",
                        state.heroPreset === "gradient-warm"
                          ? "border-[#E8590C] bg-[#E8590C]/10"
                          : "border-[#d6d3cb]"
                      )}
                    >
                      {locale === "bn" ? "ব্র্যান্ড গ্রেডিয়েন্ট" : "Brand gradient"}
                    </button>
                    <label className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#d6d3cb] px-3 text-xs font-bold cursor-pointer hover:bg-[#F5F3F0]">
                      <Upload className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
                      <span>{locale === "bn" ? "ব্যানার ছবি আপলোড" : "Upload hero image"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const uploaded = await uploadFileToDraft(f, "hero");
                          if (uploaded) {
                            updateState((prev) => ({
                              ...prev,
                              heroPreset: "custom-upload",
                              heroImageUrl: uploaded.previewUrl,
                              heroStoragePath: uploaded.storagePath,
                            }));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <Input
                    label={locale === "bn" ? "হিরো হেডলাইন" : "Hero headline"}
                    maxLength={80}
                    value={state.heroTitle}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.heroTitle.length} / 80
                  </p>
                </div>

                <div>
                  <Input
                    label={locale === "bn" ? "সাব-হেডলাইন" : "Hero sub-headline"}
                    maxLength={160}
                    value={state.heroSubtitle}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.heroSubtitle.length} / 160
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn"
                      ? "হোম পেজ সেকশন অন/অফ ও সিরিয়াল"
                      : "Home sections visibility & order"}
                  </p>
                  <div className="space-y-2">
                    {[
                      ...state.homeSections,
                      ...ALL_HOME_SECTIONS.filter((s) => !state.homeSections.includes(s)),
                    ].map((sectionKey) => {
                      const enabled = state.homeSections.includes(sectionKey);
                      const idx = state.homeSections.indexOf(sectionKey);
                      return (
                        <div
                          key={sectionKey}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#e5e2db] bg-white px-3 py-2"
                        >
                          <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => toggleSection(sectionKey)}
                              className="h-4 w-4 accent-[#E8590C]"
                            />
                            <span className="text-sm font-semibold text-[#121829]">
                              {getSectionLabel(sectionKey, locale)}
                            </span>
                          </label>
                          {enabled ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveSection(sectionKey, -1)}
                                disabled={idx <= 0}
                                aria-label="Move up"
                                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#d6d3cb] disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSection(sectionKey, 1)}
                                disabled={idx === state.homeSections.length - 1}
                                aria-label="Move down"
                                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#d6d3cb] disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Step 4: Products */}
            {step === 3 ? (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-[#121829]">
                  {locale === "bn" ? "ক্যাটাগরি ও স্যাম্পল পণ্য" : "Categories & sample products"}
                </h2>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label={locale === "bn" ? "ক্যাটাগরি সংখ্যা" : "Number of categories"}
                    type="number"
                    min={1}
                    max={30}
                    value={state.categoryCount}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        categoryCount: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                  />
                  <Select
                    label={locale === "bn" ? "মোট পণ্যের পরিমাণ" : "Approx. products"}
                    value={state.approxProductCount}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, approxProductCount: e.target.value }))
                    }
                    options={[
                      { value: "1-10", label: "1–10" },
                      { value: "10-30", label: "10–30" },
                      { value: "30-100", label: "30–100" },
                      { value: "100+", label: "100+" },
                    ]}
                  />
                </div>

                <Input
                  label={
                    locale === "bn"
                      ? "ক্যাটাগরির নাম (কমা দিয়ে লিখুন)"
                      : "Category names (comma separated)"
                  }
                  placeholder={
                    locale === "bn"
                      ? "যেমন: শাড়ি, থ্রি-পিস, পাঞ্জাবি"
                      : "e.g. Sarees, Three-Piece, Panjabi"
                  }
                  value={state.categories.join(", ")}
                  onChange={(e) => {
                    const list = e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    updateState((prev) => ({ ...prev, categories: list }));
                  }}
                />

                <label className="flex items-center gap-3 rounded-xl border border-[#e5e2db] bg-[#F5F3F0] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.productsLaterOnWhatsapp}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        productsLaterOnWhatsapp: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#E8590C]"
                  />
                  <span className="text-sm font-semibold text-[#121829]">
                    {locale === "bn"
                      ? "আমি পরে হোয়াটসঅ্যাপে পণ্যের ছবি ও দাম পাঠাব"
                      : "I'll send products later on WhatsApp"}
                  </span>
                </label>

                {!state.productsLaterOnWhatsapp ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#121829]">
                        {locale === "bn"
                          ? `স্যাম্পল পণ্য (${formatNumber(state.sampleProducts.length, locale)} / ১০)`
                          : `Sample products (${state.sampleProducts.length} / 10)`}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addSampleProduct}
                        disabled={state.sampleProducts.length >= 10}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>{locale === "bn" ? "পণ্য যোগ করুন" : "Add product"}</span>
                      </Button>
                    </div>

                    {state.sampleProducts.map((prod, idx) => (
                      <div
                        key={prod.id}
                        className="rounded-xl border border-[#e5e2db] p-3 space-y-2.5 bg-white"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#5A6175]">
                            #{formatNumber(idx + 1, locale)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateState((prev) => ({
                                ...prev,
                                sampleProducts: prev.sampleProducts.filter((p) => p.id !== prod.id),
                              }))
                            }
                            aria-label="Remove product"
                            className="text-xs text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="col-span-2">
                            <Input
                              placeholder={locale === "bn" ? "পণ্যের নাম" : "Product name"}
                              value={prod.name}
                              onChange={(e) =>
                                updateState((prev) => ({
                                  ...prev,
                                  sampleProducts: prev.sampleProducts.map((p) =>
                                    p.id === prod.id ? { ...p, name: e.target.value } : p
                                  ),
                                }))
                              }
                            />
                          </div>
                          <Input
                            type="number"
                            placeholder="৳"
                            value={prod.price}
                            onChange={(e) =>
                              updateState((prev) => ({
                                ...prev,
                                sampleProducts: prev.sampleProducts.map((p) =>
                                  p.id === prod.id
                                    ? { ...p, price: Math.max(0, Number(e.target.value) || 0) }
                                    : p
                                ),
                              }))
                            }
                          />
                        </div>

                        <label className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border border-dashed border-[#d6d3cb] px-3 text-xs font-semibold text-[#5A6175] cursor-pointer">
                          <Upload className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
                          <span>
                            {prod.imageUrl
                              ? locale === "bn"
                                ? "ছবি বদলান"
                                : "Replace photo"
                              : locale === "bn"
                                ? "পণ্যের ছবি আপলোড"
                                : "Upload photo"}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="sr-only"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const uploaded = await uploadFileToDraft(f, "product");
                              if (uploaded) {
                                updateState((prev) => ({
                                  ...prev,
                                  sampleProducts: prev.sampleProducts.map((p) =>
                                    p.id === prod.id
                                      ? {
                                          ...p,
                                          imageUrl: uploaded.previewUrl,
                                          storagePath: uploaded.storagePath,
                                        }
                                      : p
                                  ),
                                }));
                              }
                            }}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Step 5: Pages & Content */}
            {step === 4 ? (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-[#121829]">
                  {locale === "bn" ? "পেজ ও পলিসি" : "Pages & policies"}
                </h2>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#121829]">
                    {locale === "bn" ? "ওয়েবসাইটে যেসব পেজ থাকবে" : "Pages to include"}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(dict.templates.detail.pageNames).map(([pageKey, label]) => (
                      <label
                        key={pageKey}
                        className="min-h-[44px] flex items-center gap-2 rounded-xl border border-[#e5e2db] px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={state.includedPages.includes(pageKey)}
                          onChange={() => togglePage(pageKey)}
                          className="h-4 w-4 accent-[#E8590C]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="about-textarea"
                    className="block text-sm font-semibold text-[#121829] mb-1.5"
                  >
                    {locale === "bn" ? "আপনার দোকান সম্পর্কে" : "About your shop"}
                  </label>
                  <textarea
                    id="about-textarea"
                    rows={3}
                    maxLength={500}
                    value={state.aboutText}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, aboutText: e.target.value }))
                    }
                    placeholder={
                      locale === "bn"
                        ? "আপনার ব্র্যান্ডের গল্প বা বিশেষত্ব লিখুন..."
                        : "Write a short story about your shop..."
                    }
                    className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-base text-[#121829]"
                  />
                  <p className="mt-1 text-right text-[11px] text-[#5A6175]">
                    {state.aboutText.length} / 500
                  </p>
                </div>

                <div className="space-y-2">
                  <Select
                    label={locale === "bn" ? "রিটার্ন ও রিফান্ড নীতি" : "Return & refund policy"}
                    value={state.policyMode}
                    onChange={(e) => {
                      const mode = e.target.value as CustomizerState["policyMode"];
                      const presetText =
                        mode === "preset_standard"
                          ? "পণ্য ডেলিভারির পর কোনো ত্রুটি থাকলে ৩ দিনের মধ্যে পরিবর্তন বা রিটার্ন করা যাবে।"
                          : mode === "preset_strict"
                            ? "ডেলিভারিম্যানের সামনে পণ্য চেক করে নেবেন; ব্যবহারের পর রিটার্ন প্রযোজ্য নয়।"
                            : state.policyText;
                      updateState((prev) => ({
                        ...prev,
                        policyMode: mode,
                        policyText: presetText,
                      }));
                    }}
                    options={[
                      {
                        value: "preset_standard",
                        label:
                          locale === "bn"
                            ? "স্ট্যান্ডার্ড ৩ দিনের রিপ্লেসমেন্ট"
                            : "Standard 3-day replacement",
                      },
                      {
                        value: "preset_strict",
                        label:
                          locale === "bn"
                            ? "ডেলিভারির সময় চেক করে গ্রহণ"
                            : "Check in front of delivery rider",
                      },
                      {
                        value: "custom",
                        label: locale === "bn" ? "নিজের পলিসি লিখুন" : "Write custom policy",
                      },
                    ]}
                  />
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={state.policyText}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        policyMode: "custom",
                        policyText: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-base text-[#121829]"
                  />
                  <p className="text-right text-[11px] text-[#5A6175]">
                    {state.policyText.length} / 500
                  </p>
                </div>
              </div>
            ) : null}

            {/* Step Navigation inside Card */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#e5e2db]">
              <Button
                variant="outline"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                {locale === "bn" ? "← পূর্ববর্তী" : "← Back"}
              </Button>
              {step < steps.length - 1 ? (
                <Button variant="dark" onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}>
                  <span>{locale === "bn" ? "পরবর্তী ধাপ" : "Next step"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleContinueToFeatures}>
                  <span>{locale === "bn" ? "পরবর্তী: ফিচার বেছে নিন" : "Next: choose features"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#d6d3cb] bg-white/95 backdrop-blur px-4 py-3 shadow-[0_-8px_24px_rgba(18,24,41,0.08)]">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#5A6175]">
              {locale === "bn" ? "আনুমানিক শুরু মূল্য" : "Estimated total"}
            </p>
            <PriceTag amount={runningTotal} locale={locale} size="md" />
          </div>
          <Button variant="primary" onClick={handleContinueToFeatures}>
            <span>{locale === "bn" ? "পরবর্তী: ফিচার বেছে নিন" : "Next: choose features"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <Toast
        open={toast.open}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}

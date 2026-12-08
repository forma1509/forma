"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { Button, Card, Input, Select, Toast, Toggle } from "@/components/ui";
import type { PublicFaq, PublicPageDoc } from "@/lib/catalog";

export interface AdminSettingsData {
  settingsMap: Record<string, unknown>;
  pages: PublicPageDoc[];
  faqs: Array<PublicFaq & { is_active: boolean }>;
}

const SECTIONS = [{ id: "brand", label: "Business & contacts" }, { id: "orders-seo", label: "Orders, SEO & tracking" }, { id: "prompt", label: "Master build prompt" }, { id: "pages", label: "Info & policy pages" }, { id: "faqs", label: "FAQs" }];

export function SettingsAdminView({ data }: { data: AdminSettingsData }) {
  const router = useRouter();
  const s = data.settingsMap;

  const str = (k: string, d = "") => (typeof s[k] === "string" ? (s[k] as string) : d);
  const num = (k: string, d: number) => (typeof s[k] === "number" ? (s[k] as number) : d);
  const bool = (k: string, d: boolean) => (typeof s[k] === "boolean" ? (s[k] as boolean) : d);

  const [businessName, setBusinessName] = React.useState(str("business_name", "Forma"));
  const [logoPrimaryUrl, setLogoPrimaryUrl] = React.useState(str("logo_primary_url", "/brand/svg/forma-logo-primary.svg"));
  const [logoDarkUrl, setLogoDarkUrl] = React.useState(str("logo_dark_url", "/brand/svg/forma-logo-on-dark.svg"));
  const [faviconUrl, setFaviconUrl] = React.useState(str("favicon_url", "/favicon/favicon.svg"));
  const [primaryColor, setPrimaryColor] = React.useState(str("primary_color", "#E8590C"));
  const [inkColor, setInkColor] = React.useState(str("ink_color", "#121829"));
  const [paperColor, setPaperColor] = React.useState(str("paper_color", "#F5F3F0"));
  const [fontPreset, setFontPreset] = React.useState(str("font_preset", "agency"));
  const [phone, setPhone] = React.useState(str("phone", ""));
  const [whatsappNumber, setWhatsappNumber] = React.useState(str("whatsapp_number", ""));
  const [messengerUrl, setMessengerUrl] = React.useState(str("messenger_url", ""));
  const [email, setEmail] = React.useState(str("email", ""));
  const [addressBn, setAddressBn] = React.useState(str("address_bn", ""));
  const [addressEn, setAddressEn] = React.useState(str("address_en", ""));
  const [officeHoursBn, setOfficeHoursBn] = React.useState(str("office_hours_bn", ""));
  const [officeHoursEn, setOfficeHoursEn] = React.useState(str("office_hours_en", ""));
  const [facebookUrl, setFacebookUrl] = React.useState(str("facebook_url", ""));
  const [instagramUrl, setInstagramUrl] = React.useState(str("instagram_url", ""));
  const [advancePercent, setAdvancePercent] = React.useState(num("advance_percent", 50));
  const [defaultDeliveryDays, setDefaultDeliveryDays] = React.useState(num("default_delivery_days", 4));
  const [payLaterEnabled, setPayLaterEnabled] = React.useState(bool("pay_later_enabled", true));
  const [seoTitleBn, setSeoTitleBn] = React.useState(str("seo_title_bn", ""));
  const [seoTitleEn, setSeoTitleEn] = React.useState(str("seo_title_en", ""));
  const [seoDescBn, setSeoDescBn] = React.useState(str("seo_description_bn", ""));
  const [seoDescEn, setSeoDescEn] = React.useState(str("seo_description_en", ""));
  const [metaPixelId, setMetaPixelId] = React.useState(str("meta_pixel_id", ""));
  const [capiToken, setCapiToken] = React.useState(str("capi_access_token", ""));
  const [ga4Id, setGa4Id] = React.useState(str("ga4_id", ""));
  const [masterPrompt, setMasterPrompt] = React.useState(str("master_build_prompt", ""));
  const [pages, setPages] = React.useState(data.pages);
  const [faqs, setFaqs] = React.useState(data.faqs);

  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const uploadBrandAsset = async (file: File, setter: (url: string) => void) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "brand");
    const res = await fetch("/api/admin/assets", { method: "POST", body: fd });
    const json = (await res.json()) as { url?: string };
    if (res.ok && json.url) {
      setter(json.url);
      setToast({ open: true, message: "Asset uploaded" });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        settings: [
          { key: "business_name", value: businessName, is_public: true },
          { key: "logo_primary_url", value: logoPrimaryUrl, is_public: true },
          { key: "logo_dark_url", value: logoDarkUrl, is_public: true },
          { key: "favicon_url", value: faviconUrl, is_public: true },
          { key: "primary_color", value: primaryColor, is_public: true },
          { key: "ink_color", value: inkColor, is_public: true },
          { key: "paper_color", value: paperColor, is_public: true },
          { key: "font_preset", value: fontPreset, is_public: true },
          { key: "phone", value: phone, is_public: true },
          { key: "whatsapp_number", value: whatsappNumber, is_public: true },
          { key: "messenger_url", value: messengerUrl, is_public: true },
          { key: "email", value: email, is_public: true },
          { key: "address_bn", value: addressBn, is_public: true },
          { key: "address_en", value: addressEn, is_public: true },
          { key: "office_hours_bn", value: officeHoursBn, is_public: true },
          { key: "office_hours_en", value: officeHoursEn, is_public: true },
          { key: "facebook_url", value: facebookUrl, is_public: true },
          { key: "instagram_url", value: instagramUrl, is_public: true },
          { key: "advance_percent", value: advancePercent, is_public: true },
          { key: "default_delivery_days", value: defaultDeliveryDays, is_public: true },
          { key: "pay_later_enabled", value: payLaterEnabled, is_public: true },
          { key: "seo_title_bn", value: seoTitleBn, is_public: true },
          { key: "seo_title_en", value: seoTitleEn, is_public: true },
          { key: "seo_description_bn", value: seoDescBn, is_public: true },
          { key: "seo_description_en", value: seoDescEn, is_public: true },
          { key: "meta_pixel_id", value: metaPixelId, is_public: true },
          { key: "ga4_id", value: ga4Id, is_public: true },
          { key: "capi_access_token", value: capiToken, is_public: false },
          { key: "master_build_prompt", value: masterPrompt, is_public: false },
        ],
        pages,
        faqs,
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setToast({ open: true, message: "Settings saved & published" });
        router.refresh();
      } else {
        setToast({ open: true, message: "Failed to save settings" });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="sticky top-16 z-10 -mx-1 px-1 py-3 bg-[#F5F5F2]/90 backdrop-blur flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Settings</h1>
          <p className="text-sm text-[#5A6175]">Changes take effect on the public site immediately without a redeploy.</p>
        </div>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save all settings"}
        </Button>
      </div>


      <div className="grid gap-6 lg:grid-cols-[210px_1fr] items-start">
        <nav className="hidden lg:block sticky top-40 space-y-0.5" aria-label="Settings sections">
          {SECTIONS.map((sec) => (
            <a key={sec.id} href={`#${sec.id}`} className="block rounded-lg px-3 py-2 text-[13.5px] font-semibold text-slate-500 hover:text-[#121829] hover:bg-white">
              {sec.label}
            </a>
          ))}
        </nav>
        <div className="space-y-6 min-w-0">
      {/* Brand & Contacts */}
      <Card id="brand" className="scroll-mt-36 space-y-4">
        <h2 className="text-base font-extrabold text-[#121829]">Business, Logos & Contacts</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          <Input label="Support Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="WhatsApp Number (8801...)" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} />
          <Input label="Messenger URL" value={messengerUrl} onChange={(e) => setMessengerUrl(e.target.value)} />
          <Input label="Facebook URL" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} />
          <Input label="Instagram URL" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} />
          <Input label="Address (Bangla)" value={addressBn} onChange={(e) => setAddressBn(e.target.value)} />
          <Input label="Address (English)" value={addressEn} onChange={(e) => setAddressEn(e.target.value)} />
          <Input label="Office Hours (Bangla)" value={officeHoursBn} onChange={(e) => setOfficeHoursBn(e.target.value)} />
          <Input label="Office Hours (English)" value={officeHoursEn} onChange={(e) => setOfficeHoursEn(e.target.value)} />
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          <div className="space-y-1.5">
            <Input label="Header Logo URL" value={logoPrimaryUrl} onChange={(e) => setLogoPrimaryUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8590C] cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload</span>
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadBrandAsset(e.target.files[0], setLogoPrimaryUrl)} />
            </label>
          </div>
          <div className="space-y-1.5">
            <Input label="Dark Logo URL" value={logoDarkUrl} onChange={(e) => setLogoDarkUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8590C] cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload</span>
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadBrandAsset(e.target.files[0], setLogoDarkUrl)} />
            </label>
          </div>
          <div className="space-y-1.5">
            <Input label="Favicon URL" value={faviconUrl} onChange={(e) => setFaviconUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8590C] cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload</span>
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadBrandAsset(e.target.files[0], setFaviconUrl)} />
            </label>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 pt-2 border-t border-[#e5e2db]">
          <Select
            label="Font Pairing"
            value={fontPreset}
            onChange={(e) => setFontPreset(e.target.value)}
            options={[
              { value: "agency", label: "Manrope (Default Studio Font + Hind Siliguri)" },
              { value: "tech", label: "Studio Tech (Space Grotesk + Manrope + Noto Bengali)" },
              { value: "classic", label: "Editorial Serif (Instrument Serif + Manrope + Tiro Bangla)" },
            ]}
          />
          <label className="flex items-center justify-between rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
            <span>Primary Orange</span>
            <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-8 w-10 bg-transparent cursor-pointer" />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
            <span>Ink Navy</span>
            <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 w-10 bg-transparent cursor-pointer" />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
            <span>Paper Bg</span>
            <input type="color" value={paperColor} onChange={(e) => setPaperColor(e.target.value)} className="h-8 w-10 bg-transparent cursor-pointer" />
          </label>
        </div>
      </Card>

      {/* Order, Tracking & SEO */}
      <Card id="orders-seo" className="scroll-mt-36 space-y-4">
        <h2 className="text-base font-extrabold text-[#121829]">Orders, SEO & Ad Tracking</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Advance Payment %" type="number" min={0} max={100} value={advancePercent} onChange={(e) => setAdvancePercent(Number(e.target.value) || 0)} />
          <Input label="Default Delivery Days" type="number" min={1} max={60} value={defaultDeliveryDays} onChange={(e) => setDefaultDeliveryDays(Number(e.target.value) || 4)} />
          <Input label="SEO Title (Bangla)" value={seoTitleBn} onChange={(e) => setSeoTitleBn(e.target.value)} />
          <Input label="SEO Title (English)" value={seoTitleEn} onChange={(e) => setSeoTitleEn(e.target.value)} />
          <Input label="SEO Description (Bangla)" value={seoDescBn} onChange={(e) => setSeoDescBn(e.target.value)} />
          <Input label="SEO Description (English)" value={seoDescEn} onChange={(e) => setSeoDescEn(e.target.value)} />
          <Input label="Meta Pixel ID" value={metaPixelId} onChange={(e) => setMetaPixelId(e.target.value)} />
          <Input label="GA4 Measurement ID (G-...)" value={ga4Id} onChange={(e) => setGa4Id(e.target.value)} />
          <div className="sm:col-span-2">
            <Input
              label="Meta Conversions API Token (Server-only)"
              type="password"
              value={capiToken}
              onChange={(e) => setCapiToken(e.target.value)}
            />
          </div>
        </div>
        <Toggle label='Enable "Pay after talking to you" on order page' checked={payLaterEnabled} onChange={setPayLaterEnabled} />
      </Card>

      {/* Master AI Build Prompt */}
      <Card id="prompt" className="scroll-mt-36 space-y-3">
        <h2 className="text-base font-extrabold text-[#121829]">Master AI Build Prompt Template (Admin-only)</h2>
        <p className="text-xs text-[#5A6175]">
          Supports placeholders like <code>{"{{order_code}}"}</code>, <code>{"{{business_name}}"}</code>, <code>{"{{template_snippet}}"}</code>, <code>{"{{features_list}}"}</code>, etc.
        </p>
        <textarea
          rows={12}
          value={masterPrompt}
          onChange={(e) => setMasterPrompt(e.target.value)}
          className="w-full rounded-xl border border-[#d6d3cb] bg-[#121829] p-4 font-mono text-xs text-[#F5F3F0]"
        />
      </Card>

      {/* Editable Legal/Info Pages */}
      <Card id="pages" className="scroll-mt-36 space-y-4">
        <h2 className="text-base font-extrabold text-[#121829]">Editable Info & Policy Pages</h2>
        <div className="space-y-4">
          {pages.map((pg, idx) => (
            <div key={pg.slug} className="rounded-xl border border-[#e5e2db] p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase text-[#E8590C]">/{pg.slug}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Title (Bangla)"
                  value={pg.title_bn}
                  onChange={(e) => setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, title_bn: e.target.value } : x)))}
                />
                <Input
                  label="Title (English)"
                  value={pg.title_en}
                  onChange={(e) => setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, title_en: e.target.value } : x)))}
                />
              </div>
              <textarea
                rows={3}
                value={pg.body_bn}
                onChange={(e) => setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, body_bn: e.target.value } : x)))}
                className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-sm"
                placeholder="Body (Bangla)"
              />
              <textarea
                rows={3}
                value={pg.body_en}
                onChange={(e) => setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, body_en: e.target.value } : x)))}
                className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-sm"
                placeholder="Body (English)"
              />
            </div>
          ))}
        </div>
      </Card>

      {/* FAQs */}
      <Card id="faqs" className="scroll-mt-36 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#121829]">FAQs</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFaqs((prev) => [
                ...prev,
                {
                  id: "",
                  question_bn: "",
                  question_en: "",
                  answer_bn: "",
                  answer_en: "",
                  sort_order: prev.length + 1,
                  is_active: true,
                },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add FAQ</span>
          </Button>
        </div>
        {faqs.map((faq, idx) => (
          <div key={faq.id || idx} className="rounded-xl border border-[#e5e2db] p-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                label="Question (Bangla)"
                value={faq.question_bn}
                onChange={(e) => setFaqs((prev) => prev.map((x, i) => (i === idx ? { ...x, question_bn: e.target.value } : x)))}
              />
              <Input
                label="Question (English)"
                value={faq.question_en}
                onChange={(e) => setFaqs((prev) => prev.map((x, i) => (i === idx ? { ...x, question_en: e.target.value } : x)))}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                label="Answer (Bangla)"
                value={faq.answer_bn}
                onChange={(e) => setFaqs((prev) => prev.map((x, i) => (i === idx ? { ...x, answer_bn: e.target.value } : x)))}
              />
              <Input
                label="Answer (English)"
                value={faq.answer_en}
                onChange={(e) => setFaqs((prev) => prev.map((x, i) => (i === idx ? { ...x, answer_en: e.target.value } : x)))}
              />
            </div>
            <Toggle
              label="Visible on site"
              checked={faq.is_active}
              onChange={(v) => setFaqs((prev) => prev.map((x, i) => (i === idx ? { ...x, is_active: v } : x)))}
            />
          </div>
        ))}
      </Card>

        </div>
      </div>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </form>
  );
}

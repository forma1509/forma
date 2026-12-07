"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, FileText, LogOut, Save, ShoppingBag, User } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input, PriceTag, Toast } from "@/components/ui";
import type { ClientProfileRow } from "@/lib/clientAuth";

export interface ClientOrderSummary {
  id: string;
  order_code: string;
  receipt_number: string | null;
  business_name: string;
  status: string;
  payment_status: string;
  total: number;
  advance_amount: number;
  domain_choice: string;
  domain_name: string | null;
  coupon_code: string | null;
  live_site_url: string | null;
  customer_admin_url: string | null;
  created_at: string;
}

export function ClientAccountView({
  initialProfile,
  initialOrders,
}: {
  initialProfile: ClientProfileRow | null;
  initialOrders: ClientOrderSummary[];
}) {
  const { locale, dict } = useLanguage();
  const router = useRouter();

  const [fullName, setFullName] = React.useState(initialProfile?.full_name ?? "");
  const [phone, setPhone] = React.useState(initialProfile?.phone ?? "");
  const [whatsapp, setWhatsapp] = React.useState(initialProfile?.whatsapp ?? "");
  const [email, setEmail] = React.useState(initialProfile?.email ?? "");
  const [businessName, setBusinessName] = React.useState(initialProfile?.business_name ?? "");
  const [district, setDistrict] = React.useState(initialProfile?.district ?? "");
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/client/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, whatsapp, email, businessName, district }),
      });
      if (res.ok) {
        setToast({
          open: true,
          message: locale === "bn" ? "প্রোফাইল সেভ হয়েছে" : "Profile updated",
        });
        router.refresh();
      } else {
        setToast({ open: true, message: "Could not save profile" });
      }
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    await fetch("/api/client/profile", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="orange">
            <User className="h-3 w-3" aria-hidden="true" />
            <span>
              {locale === "bn" ? "ক্লায়েন্ট প্রোফাইল" : "Client Profile"} •{" "}
              {(initialProfile?.auth_provider ?? "email").toUpperCase()}
            </span>
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121829] mt-2">
            {fullName || (locale === "bn" ? "আমার অ্যাকাউন্ট" : "My Account")}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/templates"
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#E8590C] px-4 text-xs font-bold text-white hover:bg-[#cf4e08]"
          >
            <span>{locale === "bn" ? "নতুন সাইট অর্ডার করুন" : "Order New Website"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "bn" ? "লগআউট" : "Sign out"}</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#121829]">
            {locale === "bn" ? "আপনার তথ্য ও ব্যবসার বিবরণ" : "Profile & Business Details"}
          </h2>
          <form onSubmit={saveProfile} className="space-y-3">
            <Input
              label={locale === "bn" ? "পূর্ণ নাম *" : "Full name *"}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label={locale === "bn" ? "দোকান / ব্যবসার নাম" : "Business / Shop name"}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
            <Input
              label={locale === "bn" ? "ফোন নম্বর" : "Phone number"}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
            <Input
              label="WhatsApp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
            <Input
              label={locale === "bn" ? "ইমেইল" : "Email"}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label={locale === "bn" ? "জেলা" : "District"}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Saving..." : locale === "bn" ? "প্রোফাইল সেভ করুন" : "Save Profile"}</span>
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-extrabold text-[#121829] flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
            <span>
              {locale === "bn"
                ? `আপনার অর্ডারসমূহ (${initialOrders.length})`
                : `Your Orders & Receipts (${initialOrders.length})`}
            </span>
          </h2>

          {initialOrders.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <p className="text-sm text-[#5A6175]">
                {locale === "bn"
                  ? "আপনার প্রোফাইলে এখনো কোনো অর্ডার নেই। একটি টেমপ্লেট কাস্টমাইজ করে শুরু করুন!"
                  : "No website orders yet under this profile. Pick a template and customize your store!"}
              </p>
              <Link
                href="/templates"
                className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#121829] px-5 text-xs font-bold text-white"
              >
                <span>{locale === "bn" ? "টেমপ্লেট দেখুন" : "Browse Templates"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {initialOrders.map((ord) => (
                <Card key={ord.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E8590C]">{ord.order_code}</p>
                      <h3 className="text-base font-extrabold text-[#121829]">{ord.business_name}</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="navy">{dict.track.statuses[ord.status] ?? ord.status}</Badge>
                      <Badge variant={ord.payment_status === "verified" ? "success" : "orange"}>
                        {dict.track.paymentStatuses[ord.payment_status] ?? ord.payment_status}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e5e2db] text-xs">
                    <div className="flex items-center gap-4">
                      <span>
                        Total: <PriceTag amount={ord.total} locale={locale} size="sm" />
                      </span>
                      <span>
                        Advance: <PriceTag amount={ord.advance_amount} locale={locale} size="sm" />
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {ord.live_site_url ? (
                        <a
                          href={ord.live_site_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white"
                        >
                          <span>Live Site</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                      <Link
                        href={`/order/${ord.order_code}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d6d3cb] bg-white px-3 py-1.5 font-bold text-[#121829] hover:bg-[#F5F3F0]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
                        <span>{locale === "bn" ? "রিসিট দেখুন" : "View Receipt"}</span>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Toast
        open={toast.open}
        message={toast.message}
        variant="success"
        onClose={() => setToast({ open: false, message: "" })}
      />
    </section>
  );
}

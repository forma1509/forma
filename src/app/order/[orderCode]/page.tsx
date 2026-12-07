import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { OrderConfirmationView } from "@/components/public/OrderConfirmationView";
import { Card } from "@/components/ui";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderCode: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { orderCode } = await params;
  const { t } = await searchParams;
  const [{ settings, paymentBadges }, cookieStore] = await Promise.all([
    getPublicSiteSettings(),
    cookies(),
  ]);

  const code = decodeURIComponent(orderCode).toUpperCase();
  const cookiePair = cookieStore.get("forma_last_order")?.value ?? "";
  const [cookieCode, cookieToken] = cookiePair.split(":");
  const token = t?.trim() || (cookieCode === code ? cookieToken : "");

  let confirmedOrder: {
    orderCode: string;
    businessName: string;
    status: string;
    paymentStatus: string;
    total: number;
    advanceAmount: number;
    deliveryDays: number;
  } | null = null;

  if (isSupabaseConfigured() && token) {
    try {
      const admin = createSupabaseAdminClient();
      const { data } = await admin
        .from("orders")
        .select(
          "order_code, business_name, status, payment_status, total, advance_amount, track_token, package_id"
        )
        .eq("order_code", code)
        .maybeSingle();

      if (data && data.track_token === token) {
        let deliveryDays = settings.defaultDeliveryDays;
        if (data.package_id) {
          const { data: pkg } = await admin
            .from("packages")
            .select("delivery_days")
            .eq("id", data.package_id)
            .maybeSingle();
          if (pkg?.delivery_days) deliveryDays = pkg.delivery_days;
        }
        confirmedOrder = {
          orderCode: data.order_code,
          businessName: data.business_name,
          status: data.status,
          paymentStatus: data.payment_status,
          total: data.total,
          advanceAmount: data.advance_amount,
          deliveryDays,
        };
      }
    } catch {
      // Ignore
    }
  }

  return (
    <PublicShell settings={settings} paymentBadges={paymentBadges}>
      {confirmedOrder ? (
        <OrderConfirmationView
          order={confirmedOrder}
          whatsappNumber={settings.whatsappNumber}
        />
      ) : (
        <section className="mx-auto max-w-xl px-4 py-14">
          <Card className="space-y-4 text-center">
            <h1 className="text-xl font-extrabold text-[#121829]">অর্ডার কোড: {code}</h1>
            <p className="text-sm text-[#5A6175]">
              অর্ডার স্ট্যাটাস দেখতে আপনার অর্ডার কোড এবং মোবাইল নম্বর দিয়ে ট্র্যাক করুন।
            </p>
            <Link
              href="/track"
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#E8590C] px-5 text-sm font-bold text-white"
            >
              অর্ডার ট্র্যাক করুন
            </Link>
          </Card>
        </section>
      )}
    </PublicShell>
  );
}

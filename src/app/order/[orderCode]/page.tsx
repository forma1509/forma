import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { OrderConfirmationView, type SafeOrderReceipt } from "@/components/public/OrderConfirmationView";
import { Card } from "@/components/ui";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation & Receipt",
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

  let confirmedOrder: SafeOrderReceipt | null = null;

  if (isSupabaseConfigured() && token) {
    try {
      const admin = createSupabaseAdminClient();
      const { data } = await admin
        .from("orders")
        .select("*")
        .eq("order_code", code)
        .maybeSingle();

      if (data && data.track_token === token) {
        const [{ data: pkg }, { data: payment }, { data: ordFeatures }] = await Promise.all([
          data.package_id
            ? admin.from("packages").select("*").eq("id", data.package_id).maybeSingle()
            : Promise.resolve({ data: null }),
          admin
            .from("order_payments")
            .select("trxid, sender_number, amount, method_id, verified_at")
            .eq("order_id", data.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          admin
            .from("order_features")
            .select("price_at_order, features(name_en, name_bn)")
            .eq("order_id", data.id),
        ]);

        let methodName = "Mobile Payment";
        if (payment?.method_id) {
          const { data: pm } = await admin
            .from("payment_methods")
            .select("name")
            .eq("id", payment.method_id)
            .maybeSingle();
          if (pm?.name) methodName = pm.name;
        }

        const customFeatures = Array.isArray(data.custom_features)
          ? (data.custom_features as Array<{ title: string }>).map((cf) => cf.title)
          : [];

        const catalogFeatureNames = (ordFeatures ?? [])
          .map((row: { features: { name_en?: string } | { name_en?: string }[] | null }) =>
            Array.isArray(row.features) ? row.features[0]?.name_en : row.features?.name_en
          )
          .filter((n): n is string => Boolean(n));

        confirmedOrder = {
          orderCode: data.order_code,
          receiptNumber: data.receipt_number || data.order_code.replace(/^FM-/, "RCP-"),
          createdAt: data.created_at,
          customerName: data.customer_name,
          phone: data.phone,
          businessName: data.business_name,
          packageName: pkg?.name_en || "Package",
          afterServiceMonths: pkg?.after_service_months ?? 0,
          domainChoice: data.domain_choice,
          domainName: data.domain_name || (data.domain_suggestions?.[0] ?? null),
          domainFee: data.domain_fee ?? 0,
          couponCode: data.coupon_code ?? null,
          subtotal: data.subtotal ?? 0,
          addonsTotal: data.addons_total ?? 0,
          discountTotal: data.discount_total ?? 0,
          total: data.total,
          advanceAmount: data.advance_amount,
          deliveryDays: pkg?.delivery_days ?? settings.defaultDeliveryDays,
          status: data.status,
          paymentStatus: data.payment_status,
          paymentMethodName: methodName,
          trxid: payment?.trxid ?? null,
          senderNumber: payment?.sender_number ?? null,
          trackToken: token,
          catalogFeatures: catalogFeatureNames,
          customFeatures,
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
          businessName={settings.businessName}
        />
      ) : (
        <section className="mx-auto max-w-xl px-4 py-14">
          <Card className="space-y-4 text-center">
            <h1 className="text-xl font-extrabold text-[#121829]">
              Order {code}
            </h1>
            <p className="text-sm text-[#5A6175]">
              For privacy, use your order code and phone number on the Track Order page to check your order status and receipt.
            </p>
            <Link
              href={`/track?code=${encodeURIComponent(code)}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#E8590C] px-5 text-sm font-bold text-white"
            >
              Track order →
            </Link>
          </Card>
        </section>
      )}
    </PublicShell>
  );
}

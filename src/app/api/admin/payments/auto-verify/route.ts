import { NextResponse } from "next/server";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { tryVerifyOrderPaymentFromSms } from "@/lib/smsParser";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => ({}))) as { orderId?: string };
  const admin = createSupabaseAdminClient();

  let orderQuery = admin
    .from("orders")
    .select("id, order_code, advance_amount")
    .eq("payment_status", "submitted")
    .limit(50);

  if (body.orderId) {
    orderQuery = admin
      .from("orders")
      .select("id, order_code, advance_amount")
      .eq("id", body.orderId)
      .limit(1);
  }

  const { data: orders } = await orderQuery;
  let matchedCount = 0;

  for (const ord of orders ?? []) {
    const { data: payment } = await admin
      .from("order_payments")
      .select("trxid, amount")
      .eq("order_id", ord.id)
      .is("verified_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!payment?.trxid) continue;

    const res = await tryVerifyOrderPaymentFromSms(admin, {
      orderId: ord.id,
      trxid: payment.trxid,
      expectedAmount: payment.amount || ord.advance_amount,
    });
    if (res.matched) matchedCount += 1;
  }

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "payment_auto_verify_sweep",
    entity: "orders",
    details: { checkedCount: (orders ?? []).length, matchedCount },
  });

  return NextResponse.json({
    ok: true,
    checkedCount: (orders ?? []).length,
    matchedCount,
  });
}

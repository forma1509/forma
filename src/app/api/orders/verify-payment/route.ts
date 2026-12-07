import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { tryVerifyOrderPaymentFromSms } from "@/lib/smsParser";

const verifySchema = z.object({
  orderCode: z.string().trim().min(4).max(30),
  token: z.string().trim().min(8).max(80),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, order_code, track_token, payment_status, advance_amount")
    .eq("order_code", parsed.data.orderCode.toUpperCase())
    .maybeSingle();

  if (!order || order.track_token !== parsed.data.token) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.payment_status === "verified") {
    return NextResponse.json({ verified: true, paymentStatus: "verified" });
  }

  const { data: paymentRow } = await admin
    .from("order_payments")
    .select("trxid, amount")
    .eq("order_id", order.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!paymentRow?.trxid) {
    return NextResponse.json({ verified: false, paymentStatus: order.payment_status });
  }

  const matchRes = await tryVerifyOrderPaymentFromSms(admin, {
    orderId: order.id,
    trxid: paymentRow.trxid,
    expectedAmount: paymentRow.amount || order.advance_amount,
  });

  return NextResponse.json({
    verified: matchRes.matched,
    paymentStatus: matchRes.matched ? "verified" : order.payment_status,
  });
}

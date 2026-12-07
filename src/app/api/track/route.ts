import { NextResponse } from "next/server";
import { trackOrderSchema } from "@/lib/schemas";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`track:${ip}`, 20, 15);
  if (!limit.allowed) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = trackOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const code = parsed.data.orderCode.toUpperCase();
  const phone = parsed.data.phone;

  try {
    const admin = createSupabaseAdminClient();
    const { data: order, error } = await admin
      .from("orders")
      .select(
        "id, order_code, business_name, status, payment_status, total, advance_amount, live_site_url, created_at, phone"
      )
      .eq("order_code", code)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const storedDigits = String(order.phone ?? "").replace(/[^\d]/g, "");
    const normalizedStored =
      storedDigits.startsWith("8801") && storedDigits.length === 13
        ? storedDigits.slice(2)
        : storedDigits;

    if (normalizedStored !== phone) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const { data: history } = await admin
      .from("order_status_history")
      .select("to_status, created_at")
      .eq("order_id", order.id)
      .order("created_at", { ascending: true });

    // Only safe public fields are returned — never prompts, notes, proofs, or uploads.
    return NextResponse.json({
      order: {
        order_code: order.order_code,
        business_name: order.business_name,
        status: order.status,
        payment_status: order.payment_status,
        total: order.total,
        advance_amount: order.advance_amount,
        live_site_url: order.live_site_url,
        created_at: order.created_at,
        history: history ?? [],
      },
    });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}

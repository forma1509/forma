import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { CouponSpec } from "@/lib/pricing";

const validateSchema = z.object({
  code: z.string().trim().min(2).max(40),
});

const FALLBACK_COUPONS: CouponSpec[] = [
  {
    code: "DOMAIN500",
    discount_type: "fixed",
    discount_value: 500,
    applies_to: "domain",
    min_order_amount: 0,
  },
  {
    code: "FORMA10",
    discount_type: "percent",
    discount_value: 10,
    applies_to: "all",
    min_order_amount: 3000,
  },
];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "কুপন কোড দিন / Enter a valid code." }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();

  if (!isSupabaseConfigured()) {
    const fb = FALLBACK_COUPONS.find((c) => c.code === code);
    if (!fb) return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 404 });
    return NextResponse.json({ valid: true, coupon: fb });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("coupons")
      .select("*")
      .ilike("code", code)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "কুপন কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।" }, { status: 404 });
    }

    if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "এই কুপনটির মেয়াদ শেষ হয়ে গেছে।" }, { status: 400 });
    }
    if (typeof data.max_uses === "number" && data.used_count >= data.max_uses) {
      return NextResponse.json({ error: "এই কুপনটি ব্যবহারের সীমা শেষ হয়ে গেছে।" }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        code: String(data.code).toUpperCase(),
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        applies_to: data.applies_to,
        min_order_amount: data.min_order_amount ?? 0,
      } satisfies CouponSpec,
    });
  } catch {
    return NextResponse.json({ error: "Could not validate coupon." }, { status: 500 });
  }
}

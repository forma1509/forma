import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const couponSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().max(300).default(""),
  discount_type: z.enum(["fixed", "percent"]).default("fixed"),
  discount_value: z.number().int().min(0),
  applies_to: z.enum(["all", "domain", "package"]).default("all"),
  min_order_amount: z.number().int().min(0).default(0),
  max_uses: z.number().int().positive().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coupon data" },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { id, ...fields } = parsed.data;
  const payload = {
    ...fields,
    max_uses: fields.max_uses ?? null,
    expires_at: fields.expires_at ? new Date(fields.expires_at).toISOString() : null,
  };

  const query = id
    ? supabase.from("coupons").update(payload).eq("id", id).select("*").single()
    : supabase.from("coupons").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: id ? "coupon_updated" : "coupon_created",
    entity: "coupons",
    entityId: data.id,
    details: { code: data.code },
  });

  revalidatePath("/order");
  return NextResponse.json({ coupon: data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing coupon id" }, { status: 400 });

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("coupons").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}

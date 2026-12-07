import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const paymentMethodSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(1).max(120),
  logo_url: z.string().trim().nullable().optional(),
  account_number: z.string().trim().max(120).default(""),
  account_type: z.string().trim().max(60).default("Personal"),
  brand_color: z.string().trim().max(20).default("#121829"),
  instructions_bn: z.string().trim().max(800).default(""),
  instructions_en: z.string().trim().max(800).default(""),
  require_trxid: z.boolean().default(true),
  require_screenshot: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export async function POST(request: Request) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = paymentMethodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payment method" },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { id, ...fields } = parsed.data;
  const query = id
    ? supabase.from("payment_methods").update(fields).eq("id", id).select("*").single()
    : supabase.from("payment_methods").insert(fields).select("*").single();

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: id ? "payment_method_updated" : "payment_method_created",
    entity: "payment_methods",
    entityId: data.id,
    details: { name: data.name },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ method: data });
}

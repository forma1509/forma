import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const reviewSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  business: z.string().trim().max(160).default(""),
  photo_url: z.string().trim().nullable().optional(),
  site_url: z.string().trim().nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  body_bn: z.string().trim().min(1).max(1000),
  body_en: z.string().trim().min(1).max(1000),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid review" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { id, ...fields } = parsed.data;
  const query = id
    ? supabase.from("reviews").update(fields).eq("id", id).select("*").single()
    : supabase.from("reviews").insert(fields).select("*").single();

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: id ? "review_updated" : "review_created",
    entity: "reviews",
    entityId: data.id,
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ review: data });
}

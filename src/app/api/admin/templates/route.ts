import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const templateSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80),
  name_bn: z.string().trim().min(1).max(160),
  name_en: z.string().trim().min(1).max(160),
  description_bn: z.string().trim().max(500).default(""),
  description_en: z.string().trim().max(500).default(""),
  shop_type: z.string().trim().min(1).max(60),
  style_tags: z.array(z.string().trim()).default([]),
  thumbnail: z.string().trim().default(""),
  default_config: z.record(z.string(), z.unknown()).default({}),
  base_price: z.number().int().min(0),
  prompt_snippet: z.string().trim().default(""),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_new: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = templateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid template" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { id, ...fields } = parsed.data;

  const query = id
    ? supabase.from("templates").update(fields).eq("id", id).select("*").single()
    : supabase.from("templates").insert(fields).select("*").single();

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: id ? "template_updated" : "template_created",
    entity: "templates",
    entityId: data.id,
    details: { slug: data.slug },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ template: data });
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const packageSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80),
  name_bn: z.string().trim().min(1).max(160),
  name_en: z.string().trim().min(1).max(160),
  description_bn: z.string().trim().max(500).default(""),
  description_en: z.string().trim().max(500).default(""),
  price: z.number().int().min(0),
  delivery_days: z.number().int().min(1),
  includes_domain: z.boolean().default(false),
  domain_addon_price: z.number().int().min(0).default(1000),
  after_service_months: z.number().int().min(0).default(0),
  included_feature_limit: z.number().int().min(0).default(20),
  custom_feature_limit: z.number().int().min(0).default(0),
  extra_feature_price: z.number().int().min(0).default(300),
  custom_feature_price: z.number().int().min(0).default(500),
  is_highlighted: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  featureIds: z.array(z.string().uuid()).default([]),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = packageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid package" },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { id, featureIds, ...fields } = parsed.data;
  const query = id
    ? supabase.from("packages").update(fields).eq("id", id).select("*").single()
    : supabase.from("packages").insert(fields).select("*").single();

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase.from("package_features").delete().eq("package_id", data.id);
  if (featureIds.length > 0) {
    await supabase.from("package_features").insert(
      featureIds.map((fid) => ({ package_id: data.id, feature_id: fid }))
    );
  }

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: id ? "package_updated" : "package_created",
    entity: "packages",
    entityId: data.id,
    details: { slug: data.slug },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ pkg: { ...data, featureIds } });
}

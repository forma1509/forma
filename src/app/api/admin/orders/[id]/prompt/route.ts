import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildOrderPrompt } from "@/lib/promptGenerator";
import type { CustomizerState } from "@/customizer/types";

const promptActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("edit"),
    content: z.string().trim().min(20).max(50000),
  }),
  z.object({
    action: z.literal("regenerate"),
  }),
]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = promptActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid prompt action" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: latest } = await supabase
    .from("order_prompts")
    .select("version")
    .eq("order_id", id)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextVersion = (latest?.version ?? 0) + 1;

  if (parsed.data.action === "edit") {
    const { data: inserted, error } = await supabase
      .from("order_prompts")
      .insert({
        order_id: id,
        version: nextVersion,
        content: parsed.data.content,
        source: "edited",
        created_by: auth.admin.userId,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity({
      actorId: auth.admin.userId,
      action: "order_prompt_edited",
      entity: "order_prompts",
      entityId: inserted.id,
      details: { orderId: id, version: nextVersion },
    });

    return NextResponse.json({ prompt: inserted });
  }

  // Regenerate from latest master template + template/feature snippets
  const [
    { data: order },
    { data: orderFeatures },
    { data: uploads },
    { data: masterSetting },
  ] = await Promise.all([
    supabase.from("orders").select("*, templates(name_en, prompt_snippet)").eq("id", id).single(),
    supabase.from("order_features").select("features(name_en, slug, prompt_snippet)").eq("order_id", id),
    supabase.from("order_uploads").select("kind, file_name, storage_path").eq("order_id", id),
    supabase.from("settings").select("value").eq("key", "master_build_prompt").maybeSingle(),
  ]);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const templateObj = Array.isArray(order.templates) ? order.templates[0] : order.templates;
  const featureList = (orderFeatures ?? [])
    .map((of: { features: { name_en: string; slug: string; prompt_snippet: string } | Array<{ name_en: string; slug: string; prompt_snippet: string }> | null }) =>
      Array.isArray(of.features) ? of.features[0] : of.features
    )
    .filter((f): f is { name_en: string; slug: string; prompt_snippet: string } => Boolean(f));

  const masterText =
    typeof masterSetting?.value === "string" ? masterSetting.value : null;

  const content = buildOrderPrompt({
    masterTemplate: masterText,
    orderCode: order.order_code,
    customerName: order.customer_name,
    phone: order.phone,
    whatsapp: order.whatsapp,
    email: order.email,
    district: order.district,
    businessName: order.business_name,
    businessType: order.business_type,
    templateName: templateObj?.name_en ?? "Custom Template",
    templateSnippet: templateObj?.prompt_snippet ?? "",
    config: (order.config ?? {}) as Partial<CustomizerState>,
    features: featureList,
    paymentMethodsForSite: ["Cash on Delivery", "bKash/Nagad manual TrxID"],
    domainChoice: order.domain_choice,
    domainName: order.domain_name,
    domainSuggestions: order.domain_suggestions ?? [],
    customerNotes: order.customer_notes,
    uploads: uploads ?? [],
  });

  const { data: inserted, error } = await supabase
    .from("order_prompts")
    .insert({
      order_id: id,
      version: nextVersion,
      content,
      source: "generated",
      created_by: auth.admin.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "order_prompt_regenerated",
    entity: "order_prompts",
    entityId: inserted.id,
    details: { orderId: id, version: nextVersion },
  });

  return NextResponse.json({ prompt: inserted });
}

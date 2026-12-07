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

async function generatePromptForOrder(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  orderId: string,
  version: number,
  actorUserId: string
) {
  const [
    { data: order },
    { data: orderFeatures },
    { data: uploads },
    { data: paymentRow },
    { data: masterSetting },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*, templates(name_en, prompt_snippet), packages(name_en, price, includes_domain, after_service_months)")
      .eq("id", orderId)
      .single(),
    supabase.from("order_features").select("features(name_en, slug, prompt_snippet)").eq("order_id", orderId),
    supabase.from("order_uploads").select("kind, file_name, storage_path").eq("order_id", orderId),
    supabase
      .from("order_payments")
      .select("trxid, sender_number, payment_methods(name)")
      .eq("order_id", orderId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("settings").select("value").eq("key", "master_build_prompt").maybeSingle(),
  ]);

  if (!order) {
    return { error: "Order not found", status: 404 as const };
  }

  const templateObj = Array.isArray(order.templates) ? order.templates[0] : order.templates;
  const packageObj = Array.isArray(order.packages) ? order.packages[0] : order.packages;
  const pmObj = paymentRow?.payment_methods
    ? Array.isArray(paymentRow.payment_methods)
      ? paymentRow.payment_methods[0]
      : paymentRow.payment_methods
    : null;

  const featureList = (orderFeatures ?? [])
    .map((of: { features: { name_en: string; slug: string; prompt_snippet: string } | Array<{ name_en: string; slug: string; prompt_snippet: string }> | null }) =>
      Array.isArray(of.features) ? of.features[0] : of.features
    )
    .filter((f): f is { name_en: string; slug: string; prompt_snippet: string } => Boolean(f));

  const customFeatures = Array.isArray(order.custom_features)
    ? (order.custom_features as Array<{ title: string; description?: string }>)
    : [];

  const masterText =
    typeof masterSetting?.value === "string" ? masterSetting.value : null;

  const content = buildOrderPrompt({
    masterTemplate: masterText,
    orderCode: order.order_code,
    receiptNumber: order.receipt_number,
    customerName: order.customer_name,
    phone: order.phone,
    whatsapp: order.whatsapp,
    email: order.email,
    district: order.district,
    preferredContactTime: order.preferred_contact_time,
    businessName: order.business_name,
    businessType: order.business_type,
    templateName: templateObj?.name_en ?? "Custom Template",
    templateSnippet: templateObj?.prompt_snippet ?? "",
    packageName: packageObj?.name_en ?? "Package",
    packagePrice: packageObj?.price ?? order.subtotal,
    afterServiceMonths: packageObj?.after_service_months ?? 0,
    includesDomain: packageObj?.includes_domain ?? false,
    domainFee: order.domain_fee ?? 0,
    couponCode: order.coupon_code ?? null,
    discountTotal: order.discount_total ?? 0,
    totalAmount: order.total,
    advanceAmount: order.advance_amount,
    paymentStatus: order.payment_status,
    paymentMethodName: (pmObj as { name?: string } | null)?.name ?? null,
    trxid: paymentRow?.trxid ?? null,
    senderNumber: paymentRow?.sender_number ?? null,
    config: (order.config ?? {}) as Partial<CustomizerState>,
    features: featureList,
    customFeatures,
    paymentMethodsForSite: ["Cash on Delivery", "bKash / Nagad TrxID + Auto Verification"],
    domainChoice: order.domain_choice,
    domainName: order.domain_name,
    domainSuggestions: order.domain_suggestions ?? [],
    customerNotes: order.customer_notes,
    uploads: uploads ?? [],
  });

  const { data: inserted, error } = await supabase
    .from("order_prompts")
    .insert({
      order_id: orderId,
      version,
      content,
      source: "generated",
      created_by: actorUserId,
    })
    .select("*")
    .single();

  if (error) {
    return { error: error.message, status: 500 as const };
  }

  return { prompt: inserted };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const supabase = createSupabaseAdminClient();
  const { data: latest } = await supabase
    .from("order_prompts")
    .select("*")
    .eq("order_id", id)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest?.content) {
    return NextResponse.json({ prompt: latest });
  }

  const generated = await generatePromptForOrder(supabase, id, (latest?.version ?? 0) + 1, auth.admin.userId);
  if ("error" in generated) {
    return NextResponse.json({ error: generated.error }, { status: generated.status });
  }

  return NextResponse.json({ prompt: generated.prompt });
}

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

  const generated = await generatePromptForOrder(supabase, id, nextVersion, auth.admin.userId);
  if ("error" in generated) {
    return NextResponse.json({ error: generated.error }, { status: generated.status });
  }

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "order_prompt_regenerated",
    entity: "order_prompts",
    entityId: generated.prompt.id,
    details: { orderId: id, version: nextVersion },
  });

  return NextResponse.json({ prompt: generated.prompt });
}

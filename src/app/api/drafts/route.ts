import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizeBdPhone } from "@/lib/schemas";

const draftUpsertSchema = z.object({
  draftToken: z.string().trim().min(8).max(80),
  templateId: z.string().trim().min(1).max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => normalizeBdPhone(v))
    .refine((v) => /^01[3-9]\d{8}$/.test(v), {
      message: "Valid BD phone required to save cloud draft",
    }),
  config: z.record(z.string(), z.unknown()),
  features: z.array(z.string()).default([]),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token")?.trim();
  if (!token || token.length < 8) {
    return NextResponse.json({ error: "Invalid draft token" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ draft: null });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("drafts")
      .select("draft_token, template_id, phone, config, features, updated_at")
      .eq("draft_token", token)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    return NextResponse.json({ draft: data ?? null });
  } catch {
    return NextResponse.json({ draft: null });
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`draft:${ip}`, 60, 15);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = draftUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid draft payload" },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ saved: "local_only" });
  }

  try {
    const admin = createSupabaseAdminClient();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      parsed.data.templateId
    );

    const { error } = await admin.from("drafts").upsert(
      {
        draft_token: parsed.data.draftToken,
        template_id: isUuid ? parsed.data.templateId : null,
        phone: parsed.data.phone,
        config: parsed.data.config,
        features: parsed.data.features,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      { onConflict: "draft_token" }
    );

    if (error) {
      return NextResponse.json({ saved: "local_only" });
    }

    return NextResponse.json({ saved: "database" });
  } catch {
    return NextResponse.json({ saved: "local_only" });
  }
}

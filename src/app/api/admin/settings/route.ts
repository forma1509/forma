import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const settingsPayloadSchema = z.object({
  settings: z
    .array(
      z.object({
        key: z.string().min(1).max(100),
        value: z.unknown(),
        is_public: z.boolean(),
      })
    )
    .default([]),
  pages: z
    .array(
      z.object({
        slug: z.string().min(1),
        title_bn: z.string().min(1),
        title_en: z.string().min(1),
        body_bn: z.string().min(1),
        body_en: z.string().min(1),
      })
    )
    .optional(),
  faqs: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        question_bn: z.string().min(1),
        question_en: z.string().min(1),
        answer_bn: z.string().min(1),
        answer_en: z.string().min(1),
        sort_order: z.number().int().default(0),
        is_active: z.boolean().default(true),
      })
    )
    .optional(),
});

export async function POST(request: Request) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = settingsPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (parsed.data.settings.length > 0) {
    for (const s of parsed.data.settings) {
      const { error } = await supabase.from("settings").upsert(
        {
          key: s.key,
          value: s.value,
          is_public: s.is_public,
        },
        { onConflict: "key" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (parsed.data.pages) {
    for (const pg of parsed.data.pages) {
      await supabase
        .from("pages")
        .upsert({ ...pg, is_active: true }, { onConflict: "slug" });
    }
  }

  if (parsed.data.faqs) {
    for (const faq of parsed.data.faqs) {
      if (faq.id) {
        await supabase.from("faqs").update(faq).eq("id", faq.id);
      } else {
        await supabase.from("faqs").insert(faq);
      }
    }
  }

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "settings_updated",
    entity: "settings",
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

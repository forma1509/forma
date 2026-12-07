import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const forgotSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`admin-forgot:${ip}`, 5, 15);
  if (!limit.allowed) {
    return NextResponse.json({ ok: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success || !isSupabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { siteUrl } = getPublicEnv();
    await supabase?.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${siteUrl}/admin/login`,
    });
  } catch {
    // Always return generic success to avoid email enumeration
  }

  return NextResponse.json({ ok: true });
}

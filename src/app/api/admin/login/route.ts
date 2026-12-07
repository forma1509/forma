import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { verifyTurnstileToken } from "@/lib/turnstile";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  totpCode: z.string().trim().optional(),
  turnstileToken: z.string().optional().default(""),
});

const GENERIC_AUTH_ERROR = "Invalid email or password.";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 400 });
  }

  // 5 failed tries locks the form for 15 minutes
  const ipLimit = await checkRateLimit(`admin-login:${ip}`, 5, 15);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json({ error: "Human verification failed." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured yet." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth client unavailable" }, { status: 500 });
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (authError || !authData.user) {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
  }

  // Verify admin profile
  const adminClient = createSupabaseAdminClient();
  const { data: profile } = await adminClient
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 403 });
  }

  // Optional 2FA TOTP check if enrolled
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const verifiedTotp = (factors?.totp ?? []).find((f) => f.status === "verified");
  if (verifiedTotp) {
    if (!parsed.data.totpCode) {
      return NextResponse.json({ requiresTotp: true }, { status: 200 });
    }
    const { data: challenge, error: chError } = await supabase.auth.mfa.challenge({
      factorId: verifiedTotp.id,
    });
    if (chError || !challenge) {
      return NextResponse.json({ error: "Could not start 2FA challenge." }, { status: 400 });
    }
    const { error: verError } = await supabase.auth.mfa.verify({
      factorId: verifiedTotp.id,
      challengeId: challenge.id,
      code: parsed.data.totpCode,
    });
    if (verError) {
      return NextResponse.json({ error: "Invalid authenticator code." }, { status: 401 });
    }
  }

  return NextResponse.json({ ok: true, role: profile.role });
}

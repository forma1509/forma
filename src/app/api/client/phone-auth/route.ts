import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { bdPhoneSchema } from "@/lib/schemas";
import { phoneToSyntheticEmail } from "@/lib/clientAuth";

const authSchema = z.object({
  mode: z.enum(["phone_signup", "phone_login", "email_signup", "email_login"]),
  phone: z.string().optional().default(""),
  email: z.string().optional().default(""),
  password: z.string().min(6, "পাসওয়ার্ড বা পিন কমপক্ষে ৬ অক্ষরের হতে হবে").max(72),
  fullName: z.string().trim().max(120).optional().default(""),
  businessName: z.string().trim().max(140).optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`client-auth:${ip}`, 20, 15);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON" }, { status: 400 });
  }

  const parsed = authSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your inputs." },
      { status: 400 }
    );
  }

  const { mode, password, fullName, businessName } = parsed.data;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth service unavailable." }, { status: 503 });
  }

  const admin = createSupabaseAdminClient();

  if (mode === "phone_signup" || mode === "phone_login") {
    const phoneCheck = bdPhoneSchema.safeParse(parsed.data.phone);
    if (!phoneCheck.success) {
      return NextResponse.json(
        { error: phoneCheck.error.issues[0]?.message ?? "Invalid BD phone number." },
        { status: 400 }
      );
    }
    const cleanPhone = phoneCheck.data;
    const syntheticEmail = phoneToSyntheticEmail(cleanPhone);

    if (mode === "phone_signup") {
      if (fullName.trim().length < 2) {
        return NextResponse.json({ error: "আপনার নাম দিন / Enter your full name." }, { status: 400 });
      }
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email: syntheticEmail,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName.trim(),
          phone: cleanPhone,
        },
      });
      if (createErr || !created.user) {
        return NextResponse.json(
          {
            error: createErr?.message?.toLowerCase().includes("already")
              ? "এই ফোন নম্বর দিয়ে ইতোমধ্যে অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।"
              : createErr?.message ?? "Could not create account.",
          },
          { status: 400 }
        );
      }

      await admin.from("client_profiles").upsert(
        {
          user_id: created.user.id,
          full_name: fullName.trim(),
          phone: cleanPhone,
          whatsapp: cleanPhone,
          email: parsed.data.email?.trim() || null,
          business_name: businessName.trim(),
          auth_provider: "phone",
        },
        { onConflict: "user_id" }
      );
    }

    const { data: sessionData, error: signInErr } = await supabase.auth.signInWithPassword({
      email: syntheticEmail,
      password,
    });

    if (signInErr || !sessionData.user) {
      return NextResponse.json(
        { error: "ফোন নম্বর বা পিন সঠিক নয় / Invalid phone number or PIN." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true, userId: sessionData.user.id });
  }

  // Email signup / login
  const emailTrimmed = parsed.data.email.trim().toLowerCase();
  const emailValid = z.string().email().safeParse(emailTrimmed);
  if (!emailValid.success) {
    return NextResponse.json({ error: "সঠিক ইমেইল ঠিকানা দিন / Enter a valid email." }, { status: 400 });
  }

  if (mode === "email_signup") {
    if (fullName.trim().length < 2) {
      return NextResponse.json({ error: "আপনার নাম দিন / Enter your full name." }, { status: 400 });
    }
    const cleanPhoneRes = parsed.data.phone ? bdPhoneSchema.safeParse(parsed.data.phone) : null;
    const cleanPhone = cleanPhoneRes?.success ? cleanPhoneRes.data : null;

    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: emailTrimmed,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName.trim() },
    });
    if (createErr || !created.user) {
      return NextResponse.json(
        {
          error: createErr?.message?.toLowerCase().includes("already")
            ? "এই ইমেইল দিয়ে ইতোমধ্যে অ্যাকাউন্ট রয়েছে। লগইন করুন।"
            : createErr?.message ?? "Could not create account.",
        },
        { status: 400 }
      );
    }

    await admin.from("client_profiles").upsert(
      {
        user_id: created.user.id,
        full_name: fullName.trim(),
        phone: cleanPhone,
        whatsapp: cleanPhone || "",
        email: emailTrimmed,
        business_name: businessName.trim(),
        auth_provider: "email",
      },
      { onConflict: "user_id" }
    );
  }

  const { data: sessionData, error: signInErr } = await supabase.auth.signInWithPassword({
    email: emailTrimmed,
    password,
  });

  if (signInErr || !sessionData.user) {
    return NextResponse.json(
      { error: "ইমেইল বা পাসওয়ার্ড সঠিক নয় / Invalid email or password." },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, userId: sessionData.user.id });
}

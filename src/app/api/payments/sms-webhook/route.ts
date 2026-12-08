import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminApi } from "@/lib/adminAuth";
import { ingestAndMatchSms } from "@/lib/smsParser";

const smsPayloadSchema = z.object({
  message: z.string().trim().min(6).max(1200).optional(),
  text: z.string().trim().min(6).max(1200).optional(),
  body: z.string().trim().min(6).max(1200).optional(),
  msg: z.string().trim().min(6).max(1200).optional(),
  sms: z.string().trim().min(6).max(1200).optional(),
  messages: z.array(z.string().trim().min(6).max(1200)).max(25).optional(),
  receivedAt: z.string().optional(),
  // Sender of the SMS, as forwarded by apps like "SMS to URL Forwarder" / "SMS Forwarder"
  from: z.string().trim().max(60).optional(),
  sender: z.string().trim().max(60).optional(),
  sentStamp: z.union([z.string(), z.number()]).optional(),
  receivedStamp: z.union([z.string(), z.number()]).optional(),
});

/** Official MFS sender IDs. Anything else (a normal phone number) could be a spoofed SMS. */
const TRUSTED_SENDERS = ["bkash", "nagad", "16247", "16167", "rocket", "16216", "dbbl"];

function isTrustedSender(raw: string | undefined): boolean {
  if (!raw) return true; // forwarder did not send a sender — rely on the app-side filter
  const s = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  return TRUSTED_SENDERS.some((t) => s === t || s.includes(t));
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export async function POST(request: Request) {
  const adminClient = createSupabaseAdminClient();
  const reqUrl = new URL(request.url);

  // Check authentication: valid Admin session OR x-forma-webhook-secret header OR ?secret=... query param
  let authorized = false;
  const authSession = await requireAdminApi();
  if (authSession.admin) {
    authorized = true;
  } else {
    const providedSecret =
      request.headers.get("x-forma-webhook-secret")?.trim() ||
      reqUrl.searchParams.get("secret")?.trim() ||
      "";
    const { data: settingRow } = await adminClient
      .from("settings")
      .select("value")
      .eq("key", "payment_sms_webhook_secret")
      .maybeSingle();

    const configuredSecret =
      (typeof settingRow?.value === "string" && settingRow.value.trim()) ||
      process.env.PAYMENT_SMS_WEBHOOK_SECRET?.trim() ||
      "";

    // The old public default secret is never accepted.
    if (
      configuredSecret &&
      configuredSecret !== "forma-sms-verify-2026" &&
      configuredSecret.length >= 16 &&
      providedSecret &&
      safeEqual(providedSecret, configuredSecret)
    ) {
      authorized = true;
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized webhook request" }, { status: 401 });
  }

  let body: unknown = null;
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const fd = await request.formData();
      body = Object.fromEntries(fd.entries());
    } else {
      body = await request.json();
    }
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  const parsed = smsPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide message/text or messages array." }, { status: 400 });
  }

  const single =
    parsed.data.message ||
    parsed.data.text ||
    parsed.data.body ||
    parsed.data.msg ||
    parsed.data.sms;

  const rawList = [...(single ? [single] : []), ...(parsed.data.messages ?? [])];

  if (rawList.length === 0) {
    return NextResponse.json({ error: "No SMS message provided." }, { status: 400 });
  }

  const senderId = parsed.data.from || parsed.data.sender;
  if (!isTrustedSender(senderId)) {
    return NextResponse.json({ ok: true, processed: 0, ignored: true, reason: "Sender is not an official bKash/Nagad/Rocket ID" });
  }

  const results = [];
  for (const msg of rawList) {
    const outcome = await ingestAndMatchSms(adminClient, msg, parsed.data.receivedAt);
    results.push(outcome);
  }

  return NextResponse.json({
    ok: true,
    processed: results.length,
    matchedCount: results.filter((r) => r.status === "matched").length,
    results,
  });
}

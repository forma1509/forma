import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeBdPhone } from "@/lib/schemas";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().default(""),
  whatsapp: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().email().optional().or(z.literal("")),
  businessName: z.string().trim().max(160).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
});

export async function GET() {
  const session = await getCurrentClientSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, profile: null, orders: [] });
  }

  const admin = createSupabaseAdminClient();
  const filters: string[] = [`client_user_id.eq.${session.userId}`];
  if (session.profile?.phone) {
    filters.push(`phone.eq.${session.profile.phone}`);
  }
  if (session.profile?.email) {
    filters.push(`email.eq.${session.profile.email}`);
  }

  const { data: orders } = await admin
    .from("orders")
    .select(
      "id, order_code, receipt_number, business_name, status, payment_status, total, advance_amount, domain_choice, domain_name, coupon_code, live_site_url, customer_admin_url, created_at"
    )
    .or(filters.join(","))
    .order("created_at", { ascending: false })
    .limit(30);

  return NextResponse.json({
    authenticated: true,
    profile: session.profile,
    orders: orders ?? [],
  });
}

export async function PATCH(request: Request) {
  const session = await getCurrentClientSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const cleanPhone = parsed.data.phone ? normalizeBdPhone(parsed.data.phone) : null;
  const cleanWa = parsed.data.whatsapp ? normalizeBdPhone(parsed.data.whatsapp) : cleanPhone || "";

  const admin = createSupabaseAdminClient();
  const { data: updated, error } = await admin
    .from("client_profiles")
    .upsert(
      {
        user_id: session.userId,
        full_name: parsed.data.fullName,
        phone: cleanPhone,
        whatsapp: cleanWa,
        email: parsed.data.email || null,
        business_name: parsed.data.businessName,
        district: parsed.data.district,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not save profile" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, profile: updated });
}

export async function POST() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}

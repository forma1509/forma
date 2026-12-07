import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const inviteSchema = z.object({
  email: z.string().trim().email(),
  fullName: z.string().trim().min(1).max(120),
  role: z.enum(["owner", "staff"]),
  password: z.string().min(8).optional(),
});

const toggleUserSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["owner", "staff"]),
  isActive: z.boolean(),
});

export async function POST(request: Request) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid user input" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { email, fullName, role, password } = parsed.data;

  let userId: string;
  if (password) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error || !data.user) {
      return NextResponse.json({ error: error?.message ?? "Failed to create user" }, { status: 400 });
    }
    userId = data.user.id;
  } else {
    const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName },
    });
    if (error || !data.user) {
      return NextResponse.json({ error: error?.message ?? "Failed to invite user" }, { status: 400 });
    }
    userId = data.user.id;
  }

  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .upsert(
      { user_id: userId, full_name: fullName, role, is_active: true },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (profErr) return NextResponse.json({ error: profErr.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "admin_user_added",
    entity: "profiles",
    entityId: profile.id,
    details: { email, role },
  });

  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = toggleUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update" }, { status: 400 });
  }

  if (parsed.data.userId === auth.admin.userId && !parsed.data.isActive) {
    return NextResponse.json({ error: "You cannot deactivate your own owner account." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role, is_active: parsed.data.isActive })
    .eq("user_id", parsed.data.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity({
    actorId: auth.admin.userId,
    action: "admin_user_updated",
    entity: "profiles",
    entityId: parsed.data.userId,
    details: { role: parsed.data.role, is_active: parsed.data.isActive },
  });

  return NextResponse.json({ ok: true });
}

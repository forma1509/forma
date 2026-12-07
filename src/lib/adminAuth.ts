import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface AdminUser {
  userId: string;
  email: string;
  fullName: string;
  role: "owner" | "staff";
}

export async function getAdminSession(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data: userData, error } = await supabase.auth.getUser();
    if (error || !userData.user) return null;

    const adminClient = createSupabaseAdminClient();
    const { data: profile } = await adminClient
      .from("profiles")
      .select("full_name, role, is_active")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (!profile || !profile.is_active || (profile.role !== "owner" && profile.role !== "staff")) {
      return null;
    }

    return {
      userId: userData.user.id,
      email: userData.user.email ?? "",
      fullName: profile.full_name,
      role: profile.role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function requireAdminApi(): Promise<
  { admin: AdminUser; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { admin };
}

export async function requireOwnerApi(): Promise<
  { admin: AdminUser; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  const res = await requireAdminApi();
  if (res.errorResponse) return res;
  if (res.admin.role !== "owner") {
    return {
      errorResponse: NextResponse.json({ error: "Owner access required" }, { status: 403 }),
    };
  }
  return { admin: res.admin };
}

export async function logAdminActivity({
  actorId,
  action,
  entity,
  entityId,
  details = {},
}: {
  actorId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("activity_log").insert({
      actor_id: actorId,
      action,
      entity,
      entity_id: entityId ?? null,
      details,
    });
  } catch {
    // Do not block primary admin mutation on audit write
  }
}

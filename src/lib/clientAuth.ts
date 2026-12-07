import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizeBdPhone } from "@/lib/schemas";

export interface ClientProfileRow {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  whatsapp: string;
  email: string | null;
  business_name: string;
  district: string;
  auth_provider: "email" | "google" | "phone";
  created_at: string;
}

export function phoneToSyntheticEmail(phone: string): string {
  const digits = normalizeBdPhone(phone);
  return `client.${digits}@phone.forma.bd`;
}

export async function getCurrentClientSession(): Promise<{
  userId: string;
  email: string | null;
  profile: ClientProfileRow | null;
} | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin
      .from("client_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profile) {
      return {
        userId: user.id,
        email: user.email ?? null,
        profile: profile as ClientProfileRow,
      };
    }

    // Auto-create client profile on first session (e.g. Google OAuth login)
    const providerMeta = user.app_metadata?.provider;
    const authProvider: "email" | "google" | "phone" =
      providerMeta === "google"
        ? "google"
        : user.email?.endsWith("@phone.forma.bd")
          ? "phone"
          : "email";

    const inferredPhone = user.email?.endsWith("@phone.forma.bd")
      ? user.email.replace("client.", "").replace("@phone.forma.bd", "")
      : user.phone || null;

    const fullName =
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      (inferredPhone ? `Client ${inferredPhone}` : user.email?.split("@")[0] ?? "Forma Client");

    const { data: created } = await admin
      .from("client_profiles")
      .upsert(
        {
          user_id: user.id,
          full_name: fullName,
          phone: inferredPhone,
          whatsapp: inferredPhone || "",
          email: user.email?.endsWith("@phone.forma.bd") ? null : (user.email ?? null),
          auth_provider: authProvider,
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .single();

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: (created as ClientProfileRow | null) ?? null,
    };
  } catch {
    return null;
  }
}

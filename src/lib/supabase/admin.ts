import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env";

/**
 * Server-only Supabase client using the secret / service-role key.
 * Never import this file from any Client Component.
 */
export function createSupabaseAdminClient() {
  const { supabaseUrl, supabaseSecretKey } = getServerEnv();
  if (!supabaseUrl || !supabaseSecretKey || supabaseUrl.includes("YOUR_PROJECT_REF")) {
    throw new Error("Server Supabase credentials (SUPABASE_SECRET_KEY) are not configured.");
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

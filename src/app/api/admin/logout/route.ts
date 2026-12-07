import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let scope: "local" | "global" = "local";
  try {
    const body = (await request.json()) as { everywhere?: boolean };
    if (body?.everywhere) scope = "global";
  } catch {
    // Ignore empty body
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase?.auth.signOut({ scope });
    } catch {
      // Ignore
    }
  }

  return NextResponse.json({ ok: true });
}

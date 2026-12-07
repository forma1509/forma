import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentClientSession } from "@/lib/clientAuth";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/account";

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.exchangeCodeForSession(code);
      await getCurrentClientSession();
    }
  }

  const redirectTarget = next.startsWith("/") ? next : "/account";
  return NextResponse.redirect(new URL(redirectTarget, requestUrl.origin));
}

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentClientSession } from "@/lib/clientAuth";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/account";
  const redirectTarget = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const providerError = requestUrl.searchParams.get("error_description") || requestUrl.searchParams.get("error");

  const fail = (reason: string) => {
    const url = new URL("/login", requestUrl.origin);
    url.searchParams.set("auth_error", reason.slice(0, 120));
    if (redirectTarget !== "/account") url.searchParams.set("next", redirectTarget);
    return NextResponse.redirect(url);
  };

  if (providerError) return fail(providerError);
  if (!code) return fail("missing sign-in code");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail("auth is not configured");

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return fail(error.message);

  await getCurrentClientSession();
  return NextResponse.redirect(new URL(redirectTarget, requestUrl.origin));
}

export function getPublicEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabasePublishableKey:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      "",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabasePublishableKey } = getPublicEnv();
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabasePublishableKey) &&
    !supabaseUrl.includes("YOUR_PROJECT_REF") &&
    !supabasePublishableKey.includes("YOUR_SUPABASE")
  );
}

export function getServerEnv() {
  return {
    ...getPublicEnv(),
    supabaseSecretKey:
      process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY ?? "",
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    resendFromEmail: process.env.RESEND_FROM_EMAIL ?? "Forma <orders@forma.example>",
    orderAlertEmail: process.env.ORDER_ALERT_EMAIL ?? "",
    metaCapiToken: process.env.META_CAPI_ACCESS_TOKEN ?? "",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  };
}

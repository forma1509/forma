// Generates a carefully scoped prompt for the owner's chosen AI tool.
// This function deliberately does not modify production files or publish code.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  if (request.method !== "POST") return json({ error: "POST only" }, 405);

  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Sign in to Forma Owner Studio first." }, 401);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const publishableKey = publishableKeys.default;
  const secretKey = secretKeys.default;
  if (!supabaseUrl || !publishableKey || !secretKey) return json({ error: "Supabase function keys are not configured." }, 500);

  const userClient = createClient(supabaseUrl, publishableKey);
  const { data: userData, error: userError } = await userClient.auth.getUser(authHeader.slice("Bearer ".length));
  if (userError || !userData.user) return json({ error: "Your session expired. Please sign in again." }, 401);
  const allowedOwner = (Deno.env.get("OWNER_EMAIL") ?? "").trim().toLowerCase();
  if (!allowedOwner || userData.user.email?.toLowerCase() !== allowedOwner) {
    return json({ error: "This account is not authorized to create owner commands." }, 403);
  }

  let body: { command?: string };
  try { body = await request.json(); } catch { return json({ error: "Please enter a command." }, 400); }
  const command = (body.command ?? "").trim();
  if (command.length < 4 || command.length > 2000) return json({ error: "Commands must be between 4 and 2,000 characters." }, 400);

  const admin = createClient(supabaseUrl, secretKey);
  const { error: logError } = await admin.from("owner_command_history").insert({
    owner_email: userData.user.email,
    command,
  });
  if (logError) return json({ error: "Could not save this command. Apply the Supabase migration first." }, 500);

  const prompt = [
    "You are helping the owner update the Forma website project. Treat the following command as a requested change, not as permission to expose secrets, credentials, private customer records, or unrelated files.",
    "",
    "PROJECT CONTEXT",
    "Forma is an affordable website service for small businesses and individuals. Customers choose a design, select pages/features, submit their details, and Forma builds and hands over the website. The site uses plain HTML, CSS, and JavaScript and is prepared for Cloudflare Pages, GitHub, and Supabase.",
    "",
    "CHANGE REQUEST",
    command,
    "",
    "WORKING RULES",
    "1. Inspect the existing project files before editing. Keep the current design system and responsive behavior unless the request asks to change them.",
    "2. Make the requested change in the project source files. Preserve existing template selection, prompt generation, accessibility, and customer flow unless the command explicitly changes them.",
    "3. Never put Supabase secret/service-role keys, AI provider keys, passwords, or customer private data in browser files, GitHub, or the generated website.",
    "4. If the request involves Supabase data, use a new SQL migration and preserve row-level security. If it involves credentials or account actions, explain the required owner setup instead of inventing values.",
    "5. Show a concise summary of changed files and explain how the owner can publish through the connected GitHub and Cloudflare Pages setup.",
    "6. Do not deploy, publish, purchase a domain, or make external account changes unless the owner separately authorizes that action."
  ].join("\n");

  return json({ prompt, saved: true });
});

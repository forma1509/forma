import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  for (const file of [".env.local", ".env"]) {
    const full = path.resolve(process.cwd(), file);
    if (fs.existsSync(full)) {
      const dotenv = require("dotenv");
      dotenv.config({ path: full, override: false });
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim();
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Forma Owner";

async function run() {
  if (!supabaseUrl || !secretKey || supabaseUrl.includes("YOUR_PROJECT_REF")) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local / .env");
    process.exit(1);
  }

  if (!adminEmail || !adminPassword || adminPassword === "CHANGE_ME_STRONG_PASSWORD") {
    console.error("Please set valid SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.local / .env");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Ensure initial Owner user exists in Supabase Auth
  const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    throw listError;
  }

  let user = listData.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase());
  if (!user) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminName },
    });
    if (createError) throw createError;
    user = created.user;
    console.log(`Created admin auth user: ${adminEmail}`);
  } else {
    console.log(`Admin auth user already exists: ${adminEmail}`);
  }

  // 2. Upsert Owner profile
  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      full_name: adminName,
      role: "owner",
      is_active: true,
    },
    { onConflict: "user_id" }
  );
  if (profileError) throw profileError;
  console.log(`Ensured owner profile for ${adminEmail}`);

  // 3. Verify core seeded tables exist and report counts
  const checks = await Promise.all([
    supabase.from("templates").select("id", { count: "exact", head: true }),
    supabase.from("features").select("id", { count: "exact", head: true }),
    supabase.from("packages").select("id", { count: "exact", head: true }),
    supabase.from("payment_methods").select("id", { count: "exact", head: true }),
    supabase.from("settings").select("id", { count: "exact", head: true }),
  ]);

  const labels = ["templates", "features", "packages", "payment_methods", "settings"];
  labels.forEach((label, idx) => {
    const res = checks[idx];
    if (res.error) {
      console.warn(`Check ${label} failed: ${res.error.message}`);
    } else {
      console.log(`Seeded ${label}: ${res.count ?? 0} rows`);
    }
  });

  console.log("Note: Run supabase/migrations/*.sql and supabase/seed.sql in Supabase SQL Editor or via `supabase db push` if table counts are 0.");
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

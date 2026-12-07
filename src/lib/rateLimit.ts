import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";

const memoryBuckets = new Map<string, { windowStart: number; count: number }>();

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "127.0.0.1";
}

export async function checkRateLimit(
  key: string,
  maxHits: number,
  windowMinutes: number
): Promise<{ allowed: boolean; remaining: number }> {
  const windowMs = windowMinutes * 60 * 1000;
  const now = Date.now();

  if (!isSupabaseConfigured()) {
    const entry = memoryBuckets.get(key);
    if (!entry || now - entry.windowStart > windowMs) {
      memoryBuckets.set(key, { windowStart: now, count: 1 });
      return { allowed: true, remaining: maxHits - 1 };
    }
    if (entry.count >= maxHits) {
      return { allowed: false, remaining: 0 };
    }
    entry.count += 1;
    return { allowed: true, remaining: maxHits - entry.count };
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from("rate_limits")
      .select("id, window_start, hit_count")
      .eq("rate_key", key)
      .maybeSingle();

    if (!existing || now - new Date(existing.window_start).getTime() > windowMs) {
      await admin.from("rate_limits").upsert(
        {
          rate_key: key,
          window_start: new Date(now).toISOString(),
          hit_count: 1,
        },
        { onConflict: "rate_key" }
      );
      return { allowed: true, remaining: maxHits - 1 };
    }

    if (existing.hit_count >= maxHits) {
      return { allowed: false, remaining: 0 };
    }

    await admin
      .from("rate_limits")
      .update({ hit_count: existing.hit_count + 1 })
      .eq("id", existing.id);

    return { allowed: true, remaining: maxHits - (existing.hit_count + 1) };
  } catch {
    return { allowed: true, remaining: maxHits };
  }
}

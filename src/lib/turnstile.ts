import { getServerEnv } from "@/lib/env";

export async function verifyTurnstileToken(token: string, ip: string): Promise<boolean> {
  const { turnstileSecretKey } = getServerEnv();
  if (!turnstileSecretKey) {
    // Turnstile not configured in environment yet
    return true;
  }
  if (!token) {
    return false;
  }

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: turnstileSecretKey,
        response: token,
        remoteip: ip,
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

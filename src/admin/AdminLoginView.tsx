"use client";

import * as React from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui";

export function AdminLoginView({
  supabaseConfigured,
  turnstileSiteKey,
}: {
  supabaseConfigured: boolean;
  turnstileSiteKey: string;
}) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"login" | "forgot">("login");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");
  const [requiresTotp, setRequiresTotp] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    if (!turnstileSiteKey) return;
    const win = window as unknown as {
      onFormaAdminTurnstile?: (token: string) => void;
    };
    win.onFormaAdminTurnstile = (token: string) => setTurnstileToken(token);
  }, [turnstileSiteKey]);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          totpCode: requiresTotp ? totpCode : undefined,
          turnstileToken,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        requiresTotp?: boolean;
        error?: string;
      };

      if (data.requiresTotp) {
        setRequiresTotp(true);
        setMessage("Enter the 6-digit code from your authenticator app.");
        return;
      }

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Invalid email or password.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  const onForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setMessage(
        "If an admin account matches this email, a password reset link has been sent."
      );
    } catch {
      setMessage(
        "If an admin account matches this email, a password reset link has been sent."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-12 bg-[#F5F3F0] forma-grid-bg">
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}

      {/* Editorial Studio Left Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#121829] forma-dark-grid text-white p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#E8590C]/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5">
            <img
              src="/brand/forma-logo-mark.png"
              alt="Forma"
              className="h-9 w-9 rounded-xl object-contain ring-1 ring-white/15"
              width={36}
              height={36}
            />
            <span className="font-display text-2xl font-extrabold tracking-tight text-white">
              Forma
            </span>
          </div>
          <Badge variant="orange">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Studio Control</span>
          </Badge>
        </div>

        <div className="relative z-10 space-y-5 max-w-lg">
          <h2 className="text-4xl font-extrabold leading-[1.1]">
            Control every <span className="font-editorial text-[#FF7A30] font-normal">storefront</span>, order & theme from one place.
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            Manage client shop orders, verify bKash &amp; Nagad TrxID proofs, customize global typography &amp; palette, and export build prompts.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="font-mono text-xs text-[#FF7A30] font-bold">01 / ORDERS</p>
              <p className="text-xs font-semibold text-white mt-1">Live status &amp; ZIP assets</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="font-mono text-xs text-[#FF7A30] font-bold">02 / BRANDING</p>
              <p className="text-xs font-semibold text-white mt-1">Fonts, colors &amp; Meta CAPI</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-mono text-[11px] text-white/55">
          FORMA STUDIO ADMIN • SECURE SESSION
        </p>
      </div>

      {/* Sign In Column */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 py-10">
      <Card
        padded={false}
        className="w-full max-w-md overflow-hidden animate-forma-enter shadow-[0_24px_60px_-24px_rgba(18,24,41,0.2)]"
      >
        <div className="bg-[#121829] px-6 py-4 flex items-center justify-between border-b border-white/10 lg:hidden">
          <div className="inline-flex items-center gap-2">
            <img
              src="/brand/forma-logo-mark.png"
              alt="Forma"
              className="h-7 w-7 rounded-lg object-contain ring-1 ring-white/15"
              width={28}
              height={28}
            />
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Forma
            </span>
          </div>
          <Badge variant="orange">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Admin</span>
          </Badge>
        </div>
        <div className="p-6 sm:p-8 space-y-6">

        {!supabaseConfigured ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold">Supabase setup required</p>
            <p>
              Set <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
              <code>SUPABASE_SECRET_KEY</code> in <code>.env.local</code>, apply migrations, and
              run <code>npm run seed</code> to create your owner login.
            </p>
          </div>
        ) : null}

        {mode === "login" ? (
          <form onSubmit={onLogin} className="space-y-4">
            <div>
              <h1 className="text-xl font-extrabold text-[#121829]">Sign in to Forma Admin</h1>
              <p className="text-sm text-[#5A6175] mt-1">
                Restricted to authorized Forma Owner and Staff accounts.
              </p>
            </div>

            <Input
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {requiresTotp ? (
              <Input
                label="2FA Authenticator Code"
                inputMode="numeric"
                placeholder="123456"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                required
              />
            ) : null}

            {turnstileSiteKey ? (
              <div
                className="cf-turnstile"
                data-sitekey={turnstileSiteKey}
                data-callback="onFormaAdminTurnstile"
              />
            ) : null}

            {errorMsg ? (
              <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700" role="alert">
                {errorMsg}
              </p>
            ) : null}
            {message ? (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800" role="status">
                {message}
              </p>
            ) : null}

            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading ? "Signing in..." : requiresTotp ? "Verify 2FA & Sign in" : "Sign in"}
            </Button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setErrorMsg("");
                  setMessage("");
                }}
                className="font-semibold text-[#5A6175] hover:text-[#121829] underline cursor-pointer"
              >
                Forgot password?
              </button>
              <Link href="/" className="font-semibold text-[#5A6175] hover:text-[#121829]">
                ← Back to website
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={onForgot} className="space-y-4">
            <div>
              <h1 className="text-xl font-extrabold text-[#121829]">Reset password</h1>
              <p className="text-sm text-[#5A6175] mt-1">
                Enter your admin email to receive a password reset link.
              </p>
            </div>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {message ? (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800" role="status">
                {message}
              </p>
            ) : null}
            <Button type="submit" variant="dark" fullWidth disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setMessage("");
              }}
              className="text-xs font-semibold text-[#5A6175] hover:text-[#121829] underline cursor-pointer"
            >
              ← Back to login
            </button>
          </form>
        )}
        </div>
      </Card>
      </div>
    </main>
  );
}

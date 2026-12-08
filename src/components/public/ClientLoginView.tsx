"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, Phone, ShieldCheck, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function ClientLoginView({ nextUrl = "/account" }: { nextUrl?: string }) {
  const { locale } = useLanguage();
  const router = useRouter();

  const [authMethod, setAuthMethod] = React.useState<"phone" | "otp" | "email">("phone");
  const [isSignup, setIsSignup] = React.useState(false);

  const [fullName, setFullName] = React.useState("");
  const [businessName, setBusinessName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");

  const [loading, setLoading] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    const err = new URLSearchParams(window.location.search).get("auth_error");
    if (err) {
      setErrorMsg(
        locale === "bn"
          ? `লগইন সম্পন্ন হয়নি: ${err}। আবার চেষ্টা করুন বা ফোন নম্বর দিয়ে লগইন করুন।`
          : `Sign-in did not complete: ${err}. Please try again or use your phone number.`
      );
    }
  }, [locale]);

  const handleGoogleSignIn = () => handleOAuth("google");

  const handleOAuth = async (provider: "google" | "facebook") => {
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`,
        },
      });
      if (error) {
        setErrorMsg(
          /not enabled|unsupported provider/i.test(error.message)
            ? locale === "bn"
              ? "এই লগইন অপশনটি এখনো চালু করা হয়নি। ফোন নম্বর দিয়ে লগইন করুন।"
              : "This sign-in option isn't switched on yet. Please use your phone number."
            : error.message
        );
        setGoogleLoading(false);
      }
    } catch {
      setErrorMsg(
        locale === "bn"
          ? "গুগল লগইন বর্তমানে কনফিগার করা নেই।"
          : "Google login is not configured yet in Supabase Auth."
      );
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (authMethod === "otp") {
      try {
        const supabase = createSupabaseBrowserClient();
        const cleanDigits = phone.replace(/[^\d]/g, "").replace(/^88/, "");
        const formattedE164 = `+88${cleanDigits.startsWith("01") ? cleanDigits : `0${cleanDigits}`}`;
        if (!otpSent) {
          const { error } = await supabase.auth.signInWithOtp({ phone: formattedE164 });
          if (error) {
            setErrorMsg(error.message);
            return;
          }
          setOtpSent(true);
          return;
        } else {
          const { error } = await supabase.auth.verifyOtp({
            phone: formattedE164,
            token: otpCode.trim(),
            type: "sms",
          });
          if (error) {
            setErrorMsg(error.message);
            return;
          }
          await fetch("/api/client/profile");
          router.push(nextUrl);
          router.refresh();
          return;
        }
      } catch {
        setErrorMsg("MessageBird / SMS OTP failed. Ensure MessageBird is enabled in Supabase Phone Auth.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const mode =
      authMethod === "phone"
        ? isSignup
          ? "phone_signup"
          : "phone_login"
        : isSignup
          ? "email_signup"
          : "email_login";

    try {
      const res = await fetch("/api/client/phone-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          phone,
          email,
          password,
          fullName,
          businessName,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Authentication failed.");
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setErrorMsg(locale === "bn" ? "নেটওয়ার্ক সমস্যা হয়েছে।" : "Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-[#121829] forma-dark-grid text-white p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <Badge variant="orange">
              <UserPlus className="h-3 w-3" aria-hidden="true" />
              <span>{locale === "bn" ? "ক্লায়েন্ট প্রোফাইল" : "Client Portal"}</span>
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {locale === "bn"
                ? "আপনার সব অর্ডার, রিসিট ও স্টোর এক প্রোফাইলে"
                : "Manage every store, receipt & custom build from one profile"}
            </h1>
            <p className="text-sm text-white/75 leading-relaxed">
              {locale === "bn"
                ? "ফোন নম্বর, ইমেইল অথবা গুগল অ্যাকাউন্ট দিয়ে ফ্রি ক্লায়েন্ট প্রোফাইল খুলুন।"
                : "Sign in or create your client profile in seconds using phone number, email, or Google."}
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-white/80">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#FF7A30] shrink-0" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "ডিজাইন সেভ, ইনস্ট্যান্ট রিসিট ও লাইভ অর্ডার স্ট্যাটাস"
                  : "Save customizer drafts, download receipts, and track build status"}
              </span>
            </div>
          </div>
        </div>

        <Card className="lg:col-span-7 p-6 sm:p-8 space-y-5 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#121829]">
              {isSignup
                ? locale === "bn"
                  ? "নতুন ক্লায়েন্ট প্রোফাইল তৈরি করুন"
                  : "Create Client Profile"
                : locale === "bn"
                  ? "ক্লায়েন্ট লগইন"
                  : "Client Sign In"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsSignup((prev) => !prev);
                setErrorMsg("");
              }}
              className="text-xs font-bold text-[#E8590C] underline cursor-pointer"
            >
              {isSignup
                ? locale === "bn"
                  ? "আগেই অ্যাকাউন্ট আছে? লগইন করুন"
                  : "Already have a profile? Sign in"
                : locale === "bn"
                  ? "নতুন অ্যাকাউন্ট খুলুন →"
                  : "Create new profile →"}
            </button>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] hover:bg-white px-4 text-sm font-bold text-[#121829] transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>
              {googleLoading
                ? locale === "bn"
                  ? "গুগলে নেওয়া হচ্ছে..."
                  : "Connecting to Google..."
                : locale === "bn"
                  ? "Google দিয়ে চালিয়ে যান"
                  : "Continue with Google"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleOAuth("facebook")}
            disabled={googleLoading}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] px-4 text-sm font-bold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" fill="currentColor">
              <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
            </svg>
            <span>{locale === "bn" ? "Facebook দিয়ে চালিয়ে যান" : "Continue with Facebook"}</span>
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#e5e2db]" />
            <span className="mx-3 text-[11px] font-bold uppercase tracking-wider text-[#5A6175]">
              {locale === "bn" ? "অথবা" : "or"}
            </span>
            <div className="flex-grow border-t border-[#e5e2db]" />
          </div>

          {/* Method Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F5F3F0] p-1 border border-[#e5e2db]">
            <button
              type="button"
              onClick={() => {
                setAuthMethod("phone");
                setErrorMsg("");
              }}
              className={cn(
                "min-h-[40px] inline-flex items-center justify-center gap-1 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer transition-colors",
                authMethod === "phone" ? "bg-[#121829] text-white" : "text-[#5A6175]"
              )}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phone + PIN</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod("otp");
                setOtpSent(false);
                setErrorMsg("");
              }}
              className={cn(
                "min-h-[40px] inline-flex items-center justify-center gap-1 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer transition-colors",
                authMethod === "otp" ? "bg-[#121829] text-white" : "text-[#5A6175]"
              )}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SMS OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod("email");
                setErrorMsg("");
              }}
              className={cn(
                "min-h-[40px] inline-flex items-center justify-center gap-1 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer transition-colors",
                authMethod === "email" ? "bg-[#121829] text-white" : "text-[#5A6175]"
              )}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Email</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && authMethod !== "otp" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={locale === "bn" ? "আপনার নাম *" : "Full name *"}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label={locale === "bn" ? "দোকানের নাম (ঐচ্ছিক)" : "Business / Shop name"}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
            ) : null}

            {authMethod === "otp" ? (
              <>
                <Input
                  label="Mobile Number (MessageBird SMS OTP) *"
                  type="tel"
                  inputMode="tel"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={otpSent}
                  required
                />
                {otpSent ? (
                  <Input
                    label="6-Digit SMS OTP Code *"
                    inputMode="numeric"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                ) : null}
              </>
            ) : authMethod === "phone" ? (
              <Input
                label={locale === "bn" ? "মোবাইল নম্বর *" : "Phone number *"}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            ) : (
              <Input
                label={locale === "bn" ? "ইমেইল ঠিকানা *" : "Email address *"}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            )}

            {isSignup && authMethod === "email" ? (
              <Input
                label={locale === "bn" ? "মোবাইল নম্বর (ঐচ্ছিক)" : "Phone number (optional)"}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            ) : null}

            {authMethod !== "otp" ? (
              <Input
                label={
                  authMethod === "phone"
                    ? locale === "bn"
                      ? "৬-সংখ্যার পিন / পাসওয়ার্ড *"
                      : "6+ character PIN / Password *"
                    : locale === "bn"
                      ? "পাসওয়ার্ড *"
                      : "Password *"
                }
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            ) : null}

            {errorMsg ? (
              <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700" role="alert">
                {errorMsg}
              </p>
            ) : null}

            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              <span>
                {loading
                  ? locale === "bn"
                    ? "অপেক্ষা করুন..."
                    : "Please wait..."
                  : authMethod === "otp"
                    ? otpSent
                      ? "Verify SMS OTP & Sign In"
                      : "Send SMS OTP"
                    : isSignup
                      ? locale === "bn"
                        ? "প্রোফাইল তৈরি করুন"
                        : "Create Client Profile"
                      : locale === "bn"
                        ? "লগইন করুন"
                        : "Sign In"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="text-center pt-1">
              <Link href="/templates" className="text-xs font-semibold text-[#5A6175] hover:text-[#121829]">
                {locale === "bn" ? "লগইন ছাড়াই টেমপ্লেট দেখুন →" : "Browse templates without signing in →"}
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </section>
  );
}

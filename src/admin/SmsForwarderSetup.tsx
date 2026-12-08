"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Copy, KeyRound, ShieldAlert, Smartphone } from "lucide-react";

function makeSecret() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Shows the webhook an Android SMS-forwarder app must call, lets the owner
 * (re)generate the secret, and walks through the phone setup.
 */
export function SmsForwarderSetup({ webhookSecret, onToast }: { webhookSecret: string; onToast: (m: string) => void }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [origin, setOrigin] = React.useState("https://your-domain.com");
  React.useEffect(() => setOrigin(window.location.origin), []);

  const secure = webhookSecret.length >= 16 && webhookSecret !== "forma-sms-verify-2026";
  const url = `${origin}/api/payments/sms-webhook?secret=${secure ? webhookSecret : "…"}`;

  const regenerate = async () => {
    if (secure && !window.confirm("Generate a new secret? The phone app will stop working until you paste the new URL into it.")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: [{ key: "payment_sms_webhook_secret", value: makeSecret(), is_public: false }] }),
      });
      if (!res.ok) throw new Error();
      onToast("New webhook secret saved");
      router.refresh();
    } catch {
      onToast("Could not save the secret");
    } finally {
      setBusy(false);
    }
  };

  const copy = (text: string, msg: string) => {
    navigator.clipboard.writeText(text);
    onToast(msg);
  };

  return (
    <div className="space-y-4">
      {secure ? (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Webhook is protected with a private secret.
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[13px] text-amber-900">
          <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            <b>Not set up yet.</b> Generate a private secret first — auto-verification from the phone is switched off until you do.
          </span>
        </div>
      )}

      <div className="rounded-xl bg-[#121829] text-white p-3.5 space-y-2 text-[12px] font-mono">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#FF7A30] font-bold">POST webhook URL</span>
          <div className="flex gap-3">
            {secure ? (
              <button type="button" onClick={() => copy(url, "Webhook URL copied")} className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer">
                <Copy className="h-3 w-3" /> Copy
              </button>
            ) : null}
            <button type="button" onClick={regenerate} disabled={busy} className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer disabled:opacity-50">
              <KeyRound className="h-3 w-3" /> {secure ? "New secret" : "Generate secret"}
            </button>
          </div>
        </div>
        <p className="text-white/80 break-all">{url}</p>
      </div>

      <details className="group rounded-xl border border-[#E7E6E1] bg-[#FAFAF7] p-3.5 text-[13px] text-[#121829]">
        <summary className="cursor-pointer font-bold flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-[#FF7A30]" /> ফোনে সেটআপ (একবারই করতে হবে)
        </summary>
        <ol className="mt-3 space-y-2 list-decimal pl-5 leading-relaxed text-slate-700">
          <li>যে Android ফোনে বিকাশ/নগদ মার্চেন্ট বা পার্সোনাল নম্বরের SIM আছে, সেখানে Play Store থেকে <b>“SMS to URL Forwarder”</b> অ্যাপটা ইনস্টল করুন (ফ্রি, ওপেন-সোর্স)।</li>
          <li>অ্যাপে <b>Add</b> চাপুন। <b>Sender</b> ঘরে লিখুন <code>bKash</code> (নগদের জন্য আরেকটা রুল বানিয়ে <code>NAGAD</code>)। এতে শুধু আসল বিকাশ/নগদের SMS যাবে, কেউ সাধারণ নম্বর থেকে নকল SMS পাঠালে তা যাবে না।</li>
          <li><b>Webhook URL</b> ঘরে উপরের লিংকটা পেস্ট করুন। JSON template যেমন আছে তেমনই রাখুন (<code>from</code> আর <code>text</code> থাকলেই হবে)।</li>
          <li>অ্যাপকে SMS পারমিশন দিন, আর ফোনের Battery settings-এ অ্যাপটার জন্য “Unrestricted / Don’t optimize” চালু করুন, যাতে ব্যাকগ্রাউন্ডে বন্ধ না হয়।</li>
          <li>ব্যস। এখন ক্রেতা চেকআউটে TrxID দিলে আর আপনার ফোনে টাকা আসার SMS এলে, অর্ডারটা কয়েক সেকেন্ডের মধ্যে নিজে থেকেই <b>Verified</b> হয়ে যাবে। নিচের “Recent SMS logs”-এ প্রতিটা SMS দেখা যাবে।</li>
        </ol>
      </details>
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Copy, MessageSquareText, Plus, Upload } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Select, Toast, Toggle } from "@/components/ui";
import type { PublicPaymentMethod } from "@/lib/catalog";

type AdminPaymentRow = PublicPaymentMethod & { is_active: boolean };

export interface AdminSmsLogRow {
  id: string;
  provider: string;
  raw_message: string;
  parsed_trxid: string;
  parsed_amount: number;
  parsed_sender: string;
  matched_order_id: string | null;
  status: string;
  received_at: string;
}

export function PaymentsAdminView({
  methods,
  smsLogs = [],
  webhookSecret = "forma-sms-verify-2026",
}: {
  methods: AdminPaymentRow[];
  smsLogs?: AdminSmsLogRow[];
  webhookSecret?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminPaymentRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [smsText, setSmsText] = React.useState("");
  const [verifyingSms, setVerifyingSms] = React.useState(false);
  const [sweeping, setSweeping] = React.useState(false);
  const [smsResult, setSmsResult] = React.useState("");
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (m?: AdminPaymentRow) => {
    setEditing(
      m ?? {
        id: "",
        slug: "",
        name: "",
        logo_url: null,
        account_number: "",
        account_type: "Personal",
        brand_color: "#E2136E",
        instructions_bn: "",
        instructions_en: "",
        require_trxid: true,
        require_screenshot: false,
        is_active: true,
        sort_order: methods.length + 1,
      }
    );
  };

  const uploadLogo = async (file: File) => {
    if (!editing) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "payments");
    const res = await fetch("/api/admin/assets", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) {
      setEditing({ ...editing, logo_url: data.url });
      setToast({ open: true, message: "Logo uploaded" });
    }
  };

  const saveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id || undefined }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Payment method saved" });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const submitSmsBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = smsText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 5);
    if (lines.length === 0) return;

    setVerifyingSms(true);
    setSmsResult("");
    try {
      const res = await fetch("/api/payments/sms-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: lines }),
      });
      const data = (await res.json()) as {
        processed?: number;
        matchedCount?: number;
        results?: Array<{
          status: string;
          matchedOrderCode: string | null;
          parsed: { trxid: string; amount: number; provider: string };
        }>;
      };
      if (res.ok) {
        setSmsText("");
        setSmsResult(
          `Processed ${data.processed ?? 0} SMS — Auto-matched & verified ${data.matchedCount ?? 0} order(s).`
        );
        router.refresh();
      }
    } finally {
      setVerifyingSms(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Payment Methods Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#121829]">Payment Methods &amp; Auto SMS Verification</h1>
            <p className="text-sm text-[#5A6175]">
              Configure bKash, Nagad, Rocket accounts, brand colors, and automated TrxID SMS matching.
            </p>
          </div>
          <Button variant="primary" onClick={() => openEditor()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add method</span>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {methods.map((m) => (
            <Card key={m.id} className="space-y-2.5 overflow-hidden" padded={false}>
              <div
                className="px-4 py-3 text-white flex items-center justify-between"
                style={{ backgroundColor: m.brand_color || "#121829" }}
              >
                <span className="font-extrabold text-sm">{m.name}</span>
                <Badge variant={m.is_active ? "success" : "muted"}>
                  {m.is_active ? "Active" : "Disabled"}
                </Badge>
              </div>
              <div className="p-4 space-y-2.5">
                <p className="text-sm font-bold font-mono text-[#121829]">
                  {m.account_number} ({m.account_type})
                </p>
                <Button variant="outline" size="sm" onClick={() => openEditor(m)}>
                  Edit method
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Automated SMS Payment Verification Section */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquareText className="h-5 w-5 text-[#E8590C]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#121829]">
              Automated bKash / Nagad SMS Matcher
            </h2>
          </div>
          <p className="text-xs text-[#5A6175] leading-relaxed">
            Paste incoming bKash or Nagad payment SMS notifications (one per line) to instantly parse TrxID &amp; amount and auto-verify matching orders — OR point an Android SMS Forwarder app directly to the webhook below:
          </p>

          <div className="rounded-xl bg-[#121829] text-white p-3.5 space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#FF7A33]">POST /api/payments/sms-webhook</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/api/payments/sms-webhook`);
                  setToast({ open: true, message: "Webhook URL copied" });
                }}
                className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Copy URL
              </button>
            </div>
            <p className="text-white/75 break-all">
              Header: x-forma-webhook-secret: {webhookSecret} (or ?secret={webhookSecret})
            </p>
          </div>

          <form onSubmit={submitSmsBatch} className="space-y-3">
            <textarea
              rows={4}
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              placeholder='Paste SMS e.g.: You have received Tk 3,000.00 from 01712345678. TrxID BC84K2M9Q1'
              className="w-full rounded-xl border border-[#d6d3cb] bg-[#faf9f6] p-3 text-xs font-mono text-[#121829]"
            />
            {smsResult ? (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{smsResult}</span>
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" disabled={verifyingSms}>
                {verifyingSms ? "Parsing & Matching..." : "Parse SMS & Auto-Verify"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={sweeping}
                onClick={async () => {
                  setSweeping(true);
                  try {
                    const r = await fetch("/api/admin/payments/auto-verify", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({}),
                    });
                    const d = (await r.json()) as { checkedCount?: number; matchedCount?: number };
                    setSmsResult(
                      `Checked ${d.checkedCount ?? 0} pending order(s) — Matched ${d.matchedCount ?? 0}.`
                    );
                    router.refresh();
                  } finally {
                    setSweeping(false);
                  }
                }}
              >
                {sweeping ? "Checking..." : "Sweep All Pending Orders"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-6 space-y-3">
          <h2 className="text-lg font-extrabold text-[#121829]">
            Recent SMS Verification Logs ({smsLogs.length})
          </h2>
          {smsLogs.length === 0 ? (
            <p className="text-xs text-[#5A6175] py-6 text-center">
              No payment SMS logs recorded yet. Paste a bKash/Nagad SMS on the left or connect webhook.
            </p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {smsLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-[#e5e2db] bg-[#faf9f6] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold uppercase text-[#121829]">
                      {log.provider} · {log.parsed_trxid || "NO TRX"} · ৳{log.parsed_amount}
                    </span>
                    <Badge
                      variant={
                        log.status === "matched"
                          ? "success"
                          : log.status === "unmatched"
                            ? "orange"
                            : "muted"
                      }
                    >
                      {log.status}
                    </Badge>
                  </div>
                  <p className="text-[#5A6175] line-clamp-2">{log.raw_message}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Payment Method Modal */}
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Payment Method">
        {editing ? (
          <form onSubmit={saveMethod} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Slug"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                required
              />
              <Input
                label="Display Name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Account Number"
                value={editing.account_number}
                onChange={(e) => setEditing({ ...editing, account_number: e.target.value })}
                required
              />
              <Select
                label="Account Type"
                value={editing.account_type}
                onChange={(e) => setEditing({ ...editing, account_type: e.target.value })}
                options={[
                  { value: "Personal", label: "Personal" },
                  { value: "Agent", label: "Agent" },
                  { value: "Merchant", label: "Merchant" },
                  { value: "Bank", label: "Bank" },
                ]}
              />
            </div>
            <label className="flex items-center justify-between rounded-xl border border-[#d6d3cb] px-3 py-2 text-xs font-semibold">
              <span>Modal / Card Brand Color (bKash #E2136E, Nagad #ED1C24)</span>
              <input
                type="color"
                value={editing.brand_color || "#E2136E"}
                onChange={(e) => setEditing({ ...editing, brand_color: e.target.value })}
                className="h-8 w-10 bg-transparent cursor-pointer"
              />
            </label>
            <label className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-dashed border-[#d6d3cb] px-3 text-xs font-bold cursor-pointer">
              <Upload className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
              <span>{editing.logo_url ? "Replace logo" : "Upload payment logo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])}
              />
            </label>
            <Input
              label="Instructions (Bangla)"
              value={editing.instructions_bn}
              onChange={(e) => setEditing({ ...editing, instructions_bn: e.target.value })}
            />
            <Input
              label="Instructions (English)"
              value={editing.instructions_en}
              onChange={(e) => setEditing({ ...editing, instructions_en: e.target.value })}
            />
            <Toggle
              label="Require TrxID"
              checked={editing.require_trxid}
              onChange={(v) => setEditing({ ...editing, require_trxid: v })}
            />
            <Toggle
              label="Require Screenshot"
              checked={editing.require_screenshot}
              onChange={(v) => setEditing({ ...editing, require_screenshot: v })}
            />
            <Toggle
              label="Active"
              checked={editing.is_active}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save payment method"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}

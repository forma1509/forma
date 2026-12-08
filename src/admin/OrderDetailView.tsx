"use client";

import * as React from "react";
import Link from "next/link";
import { StatusPill } from "./ui";
import { QuickCopyPromptButton, OrderPromptQuickModal } from "./OrderPromptQuickModal";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileArchive,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
} from "lucide-react";
import { Badge, Button, Card, Input, Select, Toast } from "@/components/ui";
import { TemplatePreview } from "@/templates/TemplatePreview";
import type { PublicTemplate } from "@/lib/catalog";
import type { CustomizerState } from "@/customizer/types";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";

export interface OrderDetailData {
  order: {
    id: string;
    order_code: string;
    created_at: string;
    customer_name: string;
    phone: string;
    whatsapp: string;
    email: string | null;
    district: string;
    preferred_contact_time: string;
    business_name: string;
    business_type: string;
    domain_choice: string;
    domain_name: string | null;
    domain_suggestions: string[];
    domain_fee?: number;
    coupon_code?: string | null;
    receipt_number?: string | null;
    custom_features?: Array<{ title: string; description?: string }>;
    subtotal: number;
    addons_total: number;
    discount_total: number;
    total: number;
    advance_amount: number;
    payment_status: string;
    status: string;
    live_site_url: string | null;
    customer_admin_url: string | null;
    delivered_at: string | null;
    handover_notes: string | null;
    customer_notes: string | null;
    utm_source: string | null;
    utm_campaign: string | null;
    fbclid: string | null;
    config: Partial<CustomizerState>;
  };
  template: PublicTemplate | null;
  packageName: string;
  features: Array<{ id: string; name_en: string; price_at_order: number }>;
  payments: Array<{
    id: string;
    method_name: string;
    sender_number: string;
    trxid: string;
    amount: number;
    screenshot_url: string | null;
    verified_at: string | null;
    reject_reason: string | null;
  }>;
  uploads: Array<{
    id: string;
    kind: string;
    file_name: string;
    signed_url: string | null;
  }>;
  prompts: Array<{
    id: string;
    version: number;
    content: string;
    source: string;
    created_at: string;
    author_name: string;
  }>;
  history: Array<{
    id: string;
    from_status: string | null;
    to_status: string;
    note: string | null;
    created_at: string;
  }>;
  notes: Array<{
    id: string;
    body: string;
    created_at: string;
    author_name: string;
  }>;
}

export function OrderDetailView({ data }: { data: OrderDetailData }) {
  const router = useRouter();
  const { order } = data;

  const [tab, setTab] = React.useState<"overview" | "preview" | "prompt" | "delivery">("overview");
  const [status, setStatus] = React.useState(order.status);
  const [statusNote, setStatusNote] = React.useState("");
  const [rejectReason, setRejectReason] = React.useState("");
  const [newNote, setNewNote] = React.useState("");

  // Prompt state
  const [prompts, setPrompts] = React.useState(data.prompts);
  const [selectedVersion, setSelectedVersion] = React.useState(prompts[0]?.version ?? 1);
  const [compareVersion, setCompareVersion] = React.useState<number | null>(null);
  const [promptDraft, setPromptDraft] = React.useState(prompts[0]?.content ?? "");
  const [promptBusy, setPromptBusy] = React.useState(false);

  // Delivery fields
  const [liveSiteUrl, setLiveSiteUrl] = React.useState(order.live_site_url ?? "");
  const [customerAdminUrl, setCustomerAdminUrl] = React.useState(order.customer_admin_url ?? "");
  const [deliveredAt, setDeliveredAt] = React.useState(
    order.delivered_at ? order.delivered_at.slice(0, 10) : ""
  );
  const [handoverNotes, setHandoverNotes] = React.useState(order.handover_notes ?? "");

  const [toast, setToast] = React.useState<{ open: boolean; message: string; variant: "success" | "error" | "info" }>({
    open: false,
    message: "",
    variant: "info",
  });

  const activePromptObj =
    prompts.find((p) => p.version === selectedVersion) ?? prompts[0];
  const comparePromptObj =
    compareVersion !== null ? prompts.find((p) => p.version === compareVersion) : null;

  React.useEffect(() => {
    if (activePromptObj) setPromptDraft(activePromptObj.content);
  }, [activePromptObj]);

  const callWaDigits = `88${(order.whatsapp || order.phone).replace(/[^\d]/g, "").replace(/^88/, "")}`;

  const mutateOrder = async (payload: Record<string, unknown>, successMessage: string) => {
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setToast({ open: true, message: err.error ?? "Action failed", variant: "error" });
      return false;
    }
    setToast({ open: true, message: successMessage, variant: "success" });
    router.refresh();
    return true;
  };

  const handleSavePromptEdit = async () => {
    setPromptBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/prompt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "edit", content: promptDraft }),
      });
      const json = (await res.json()) as { prompt?: OrderDetailData["prompts"][number]; error?: string };
      if (!res.ok || !json.prompt) {
        setToast({ open: true, message: json.error ?? "Failed to save prompt", variant: "error" });
        return;
      }
      const next = { ...json.prompt, author_name: "You" };
      setPrompts((prev) => [next, ...prev]);
      setSelectedVersion(next.version);
      setToast({ open: true, message: `Saved prompt v${next.version}`, variant: "success" });
    } finally {
      setPromptBusy(false);
    }
  };

  const handleRegeneratePrompt = async () => {
    setPromptBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/prompt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate" }),
      });
      const json = (await res.json()) as { prompt?: OrderDetailData["prompts"][number]; error?: string };
      if (!res.ok || !json.prompt) {
        setToast({ open: true, message: json.error ?? "Failed to regenerate", variant: "error" });
        return;
      }
      const next = { ...json.prompt, author_name: "System" };
      setPrompts((prev) => [next, ...prev]);
      setSelectedVersion(next.version);
      setToast({ open: true, message: `Regenerated prompt v${next.version}`, variant: "success" });
    } finally {
      setPromptBusy(false);
    }
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptDraft);
      setToast({ open: true, message: "Build prompt copied to clipboard", variant: "success" });
    } catch {
      setToast({ open: true, message: "Select text and copy", variant: "info" });
    }
  };

  const downloadPromptMd = () => {
    const blob = new Blob([promptDraft], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.order_code}-v${selectedVersion}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const [promptModalOpen, setPromptModalOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {promptModalOpen ? (
        <OrderPromptQuickModal
          orderId={order.id}
          orderCode={order.order_code}
          businessName={order.business_name}
          onClose={() => setPromptModalOpen(false)}
        />
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A6175] hover:text-[#121829]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829] font-mono">{order.order_code}</h1>
            <StatusPill status={order.status} />
            <StatusPill status={order.payment_status} />
          </div>
          <p className="text-sm text-[#5A6175]">
            {order.business_name} · {order.customer_name}
          </p>
        </div>

        {/* One-tap Contact Actions */}
        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:${order.phone}`}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E7E6E1] bg-white px-3.5 text-[13px] font-semibold text-[#121829] hover:border-slate-300"
          >
            <Phone className="h-3.5 w-3.5 text-[#E8590C]" aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={`https://wa.me/${callWaDigits}`}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 text-[13px] font-bold text-white hover:brightness-95"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          {order.email ? (
            <a
              href={`mailto:${order.email}`}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E7E6E1] bg-white px-3.5 text-[13px] font-semibold text-[#121829] hover:border-slate-300"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Email</span>
            </a>
          ) : null}
          <Button variant="dark" size="sm" onClick={() => setTab("prompt")}>
            <span>A–Z Build Prompt</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#E7E6E1]">
        {(
          [
            { id: "overview", label: "Overview & Payment" },
            { id: "preview", label: "Live Design Preview" },
            { id: "prompt", label: `A–Z Build Prompt (${prompts.length})` },
            { id: "delivery", label: "Delivery & Notes" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "relative h-11 px-4 text-[13.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors",
              tab === t.id
                ? "text-[#121829] after:absolute after:inset-x-2 after:-bottom-px after:h-[2px] after:rounded-full after:bg-[#FF7A30]"
                : "text-slate-500 hover:text-[#121829]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview & Payment */}
      {tab === "overview" ? (
        <div className="space-y-6">
          {/* Ready-to-copy A-Z Build Prompt Command Banner */}
          <div className="rounded-2xl bg-[#0B101B] text-white p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#FF7A30]">
                <span>Ready-to-Copy Client Build Prompt (A–Z)</span>
              </div>
              <p className="text-sm font-semibold text-white">
                Complete technical brief covering brand, template, custom features, domain, package & payment proof.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <QuickCopyPromptButton
                orderId={order.id}
                label="Copy A–Z Prompt"
                className="!bg-[#FF7A30] !text-white !border-[#FF7A30] hover:!bg-[#E8590C] !px-4 !py-2 !rounded-xl !text-xs !font-bold"
              />
              <button
                type="button"
                onClick={() => setPromptModalOpen(true)}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/15 transition cursor-pointer"
              >
                Preview / Regenerate A–Z
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <Card className="space-y-4">
              <h2 className="text-base font-extrabold text-[#121829]">Customer & Selections</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-[#5A6175]">Customer</dt>
                  <dd className="font-bold">{order.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5A6175]">Phone / WhatsApp</dt>
                  <dd className="font-bold">
                    {order.phone} / {order.whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5A6175]">District & Contact Time</dt>
                  <dd className="font-semibold">
                    {order.district} ({order.preferred_contact_time || "Anytime"})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5A6175]">Domain</dt>
                  <dd className="font-semibold">
                    {order.domain_choice === "has_domain"
                      ? order.domain_name || "Owns domain"
                      : `Needs domain: ${order.domain_suggestions?.join(", ") || "-"}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5A6175]">Template & Package</dt>
                  <dd className="font-bold">
                    {data.template?.name_en ?? "Template"} · {data.packageName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5A6175]">Pricing &amp; Receipt</dt>
                  <dd className="font-bold">
                    Total {formatPrice(order.total, "en")} (Advance{" "}
                    {formatPrice(order.advance_amount, "en")})
                    {order.coupon_code ? ` · Coupon ${order.coupon_code}` : ""}
                  </dd>
                  {order.receipt_number ? (
                    <dd className="text-xs font-mono text-[#E8590C]">{order.receipt_number}</dd>
                  ) : null}
                </div>
                {order.utm_source || order.fbclid ? (
                  <div className="col-span-2">
                    <dt className="text-xs text-[#5A6175]">Ad Attribution</dt>
                    <dd className="text-xs font-mono text-[#121829]">
                      utm_source={order.utm_source || "-"} | utm_campaign={order.utm_campaign || "-"} | fbclid={order.fbclid ? "present" : "-"}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="pt-3 border-t border-[#e5e2db] space-y-2">
                <p className="text-xs font-bold text-[#5A6175]">Chosen Features</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.features.map((f) => (
                    <Badge key={f.id} variant={f.price_at_order > 0 ? "orange" : "default"}>
                      {f.name_en}
                      {f.price_at_order > 0 ? ` (+৳${f.price_at_order})` : ""}
                    </Badge>
                  ))}
                </div>
              </div>

              {Array.isArray(order.custom_features) && order.custom_features.length > 0 ? (
                <div className="pt-3 border-t border-[#e5e2db] space-y-2">
                  <p className="text-xs font-bold text-[#5A6175]">
                    Customer Custom Features ({order.custom_features.length})
                  </p>
                  <ul className="space-y-1 text-xs text-[#121829]">
                    {order.custom_features.map((cf, i) => (
                      <li key={`${cf.title}-${i}`} className="rounded-lg bg-[#faf9f6] border border-[#e5e2db] px-3 py-2">
                        <strong>{cf.title}</strong>
                        {cf.description ? <span className="text-[#5A6175]"> — {cf.description}</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {order.customer_notes ? (
                <div className="rounded-xl bg-[#F5F3F0] p-3 text-xs">
                  <p className="font-bold text-[#121829]">Customer Notes:</p>
                  <p className="text-[#5A6175] mt-1">{order.customer_notes}</p>
                </div>
              ) : null}
            </Card>

            {/* Uploaded Assets */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#121829]">
                  Uploaded Files ({data.uploads.length})
                </h2>
                <a
                  href={`/api/admin/orders/${order.id}/zip`}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#121829] px-3 text-xs font-bold text-white"
                >
                  <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download all as ZIP</span>
                </a>
              </div>
              {data.uploads.length === 0 ? (
                <p className="text-xs text-[#5A6175]">No files uploaded with this order.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.uploads.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#e5e2db] px-3 py-2"
                    >
                      <div>
                        <Badge variant="default">{u.kind}</Badge>{" "}
                        <span className="font-semibold text-[#121829] ml-1">{u.file_name}</span>
                      </div>
                      {u.signed_url ? (
                        <a
                          href={u.signed_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-[#E8590C] hover:underline"
                        >
                          Download
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Payment Verification */}
            <Card className="space-y-4">
              <h2 className="text-base font-extrabold text-[#121829]">Payment Proof</h2>
              {data.payments.length === 0 ? (
                <p className="text-xs text-[#5A6175]">
                  No payment submitted yet ({order.payment_status}).
                </p>
              ) : (
                data.payments.map((p) => (
                  <div key={p.id} className="space-y-3 border-b border-[#e5e2db] pb-3 last:border-0">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[#5A6175]">Method:</span>{" "}
                        <strong className="text-[#121829]">{p.method_name}</strong>
                      </div>
                      <div>
                        <span className="text-[#5A6175]">Amount:</span>{" "}
                        <strong className="text-[#121829]">{formatPrice(p.amount, "en")}</strong>
                      </div>
                      <div>
                        <span className="text-[#5A6175]">Sender:</span>{" "}
                        <strong className="text-[#121829]">{p.sender_number}</strong>
                      </div>
                      <div>
                        <span className="text-[#5A6175]">TrxID:</span>{" "}
                        <strong className="text-[#121829] font-mono">{p.trxid}</strong>
                      </div>
                    </div>

                    {p.screenshot_url ? (
                      <a href={p.screenshot_url} target="_blank" rel="noreferrer" className="block">
                        <img
                          src={p.screenshot_url}
                          alt="Payment proof"
                          className="max-h-48 rounded-xl border border-[#e5e2db] object-contain"
                        />
                      </a>
                    ) : null}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          mutateOrder(
                            { action: "verify_payment", paymentId: p.id, decision: "verified" },
                            "Payment marked verified"
                          )
                        }
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark verified</span>
                      </Button>
                      <Button
                        variant="dark"
                        size="sm"
                        onClick={async () => {
                          const r = await fetch("/api/admin/payments/auto-verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ orderId: order.id }),
                          });
                          const d = (await r.json()) as { matchedCount?: number };
                          if (d.matchedCount && d.matchedCount > 0) {
                            setToast({ open: true, message: "Auto-verified from SMS log!", variant: "success" });
                            router.refresh();
                          } else {
                            setToast({ open: true, message: "No matching SMS log found yet for this TrxID.", variant: "info" });
                          }
                        }}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Auto-Verify SMS</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          mutateOrder(
                            {
                              action: "verify_payment",
                              paymentId: p.id,
                              decision: "rejected",
                              rejectReason: rejectReason || "TrxID could not be verified",
                            },
                            "Payment marked rejected"
                          )
                        }
                      >
                        <span>Mark rejected</span>
                      </Button>
                    </div>
                    <Input
                      placeholder="Rejection reason (optional)"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                  </div>
                ))
              )}
            </Card>

            {/* Status Changer + Timeline */}
            <Card className="space-y-4">
              <h2 className="text-base font-extrabold text-[#121829]">Order Status & Timeline</h2>
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={[
                  { value: "new", label: "New" },
                  { value: "payment_pending", label: "Payment pending" },
                  { value: "advance_verified", label: "Advance verified" },
                  { value: "in_progress", label: "In progress" },
                  { value: "review", label: "Review" },
                  { value: "delivered", label: "Delivered" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
              />
              <Input
                label="Status note (optional)"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
              />
              <Button
                variant="dark"
                fullWidth
                onClick={() =>
                  mutateOrder(
                    { action: "update_status", status, note: statusNote },
                    "Order status updated"
                  )
                }
              >
                Update status
              </Button>

              <ul className="space-y-2 pt-3 border-t border-[#e5e2db] text-xs">
                {data.history.map((h) => (
                  <li key={h.id} className="flex justify-between gap-2 text-[#5A6175]">
                    <span>
                      <strong className="text-[#121829]">{h.to_status}</strong>
                      {h.note ? ` — ${h.note}` : ""}
                    </span>
                    <span>{h.created_at.slice(0, 16).replace("T", " ")}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Read-Only Live Preview */}
      {tab === "preview" && data.template ? (
        <Card className="space-y-4">
          <h2 className="text-base font-extrabold text-[#121829]">
            Customer Customized Design Preview (Read-Only)
          </h2>
          <TemplatePreview
            template={data.template}
            locale="bn"
            mode="interactive"
            viewport="desktop"
            config={order.config}
            sampleProducts={
              order.config.sampleProducts?.length
                ? order.config.sampleProducts.map((sp) => ({
                    name: sp.name,
                    price: sp.price,
                    imageUrl: sp.imageUrl,
                  }))
                : undefined
            }
          />
        </Card>
      ) : null}

      {/* Tab 3: AI Build Prompt */}
      {tab === "prompt" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#121829]">
                  Build Prompt (v{selectedVersion})
                </h2>
                {activePromptObj ? (
                  <Badge variant="default">{activePromptObj.source}</Badge>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={copyPrompt}>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </Button>
                <Button variant="outline" size="sm" onClick={downloadPromptMd}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>.md</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRegeneratePrompt}
                  disabled={promptBusy}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Regenerate</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSavePromptEdit}
                  disabled={promptBusy}
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save as new version</span>
                </Button>
              </div>
            </div>

            <textarea
              rows={18}
              value={promptDraft}
              onChange={(e) => setPromptDraft(e.target.value)}
              className="w-full rounded-xl border border-[#d6d3cb] bg-[#121829] p-4 font-mono text-xs leading-relaxed text-[#F5F3F0]"
            />

            {comparePromptObj ? (
              <div className="space-y-2 pt-2 border-t border-[#e5e2db]">
                <p className="text-xs font-bold text-[#5A6175]">
                  Comparing with v{comparePromptObj.version} ({comparePromptObj.source})
                </p>
                <pre className="rounded-xl bg-[#F5F3F0] p-4 text-xs whitespace-pre-wrap max-h-64 overflow-y-auto border border-[#e5e2db]">
                  {comparePromptObj.content}
                </pre>
              </div>
            ) : null}
          </Card>

          <Card className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-extrabold text-[#121829]">Version History</h3>
            <ul className="space-y-2">
              {prompts.map((pr) => (
                <li
                  key={pr.id}
                  className={cn(
                    "rounded-xl border p-3 text-xs space-y-1.5",
                    pr.version === selectedVersion
                      ? "border-[#E8590C] bg-[#E8590C]/5"
                      : "border-[#e5e2db]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#121829]">
                      v{pr.version} ({pr.source})
                    </span>
                    <span className="text-[#5A6175]">{pr.created_at.slice(0, 10)}</span>
                  </div>
                  <p className="text-[#5A6175]">By: {pr.author_name}</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedVersion(pr.version)}
                      className="font-bold text-[#E8590C] underline cursor-pointer"
                    >
                      Open
                    </button>
                    {pr.version !== selectedVersion ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCompareVersion(compareVersion === pr.version ? null : pr.version)
                        }
                        className="font-semibold text-[#5A6175] underline cursor-pointer"
                      >
                        {compareVersion === pr.version ? "Hide compare" : "Compare"}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      {/* Tab 4: Delivery & Internal Notes */}
      {tab === "delivery" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-base font-extrabold text-[#121829]">Delivery & Handover</h2>
            <Input
              label="Live site URL"
              placeholder="https://customershop.com"
              value={liveSiteUrl}
              onChange={(e) => setLiveSiteUrl(e.target.value)}
            />
            <Input
              label="Customer admin URL"
              placeholder="https://customershop.com/admin"
              value={customerAdminUrl}
              onChange={(e) => setCustomerAdminUrl(e.target.value)}
            />
            <Input
              label="Delivery date"
              type="date"
              value={deliveredAt}
              onChange={(e) => setDeliveredAt(e.target.value)}
            />
            <div>
              <label className="block text-sm font-semibold text-[#121829] mb-1.5">
                Handover notes
              </label>
              <textarea
                rows={4}
                value={handoverNotes}
                onChange={(e) => setHandoverNotes(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <Button
              variant="primary"
              onClick={() =>
                mutateOrder(
                  {
                    action: "update_delivery",
                    liveSiteUrl,
                    customerAdminUrl,
                    deliveredAt,
                    handoverNotes,
                  },
                  "Delivery details saved"
                )
              }
            >
              Save delivery details
            </Button>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-extrabold text-[#121829]">
              Internal Notes (Admin-Only)
            </h2>
            <textarea
              rows={3}
              placeholder="Add an internal note for the Forma team..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full rounded-xl border border-[#d6d3cb] bg-white px-3.5 py-2.5 text-sm"
            />
            <Button
              variant="dark"
              onClick={async () => {
                if (!newNote.trim()) return;
                const ok = await mutateOrder(
                  { action: "add_note", body: newNote },
                  "Internal note added"
                );
                if (ok) setNewNote("");
              }}
            >
              Add note
            </Button>

            <ul className="space-y-2.5 pt-2 border-t border-[#e5e2db]">
              {data.notes.map((n) => (
                <li key={n.id} className="rounded-xl bg-[#F5F3F0] p-3 text-xs space-y-1">
                  <div className="flex justify-between text-[#5A6175]">
                    <strong>{n.author_name}</strong>
                    <span>{n.created_at.slice(0, 16).replace("T", " ")}</span>
                  </div>
                  <p className="text-[#121829]">{n.body}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      <Toast
        open={toast.open}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}

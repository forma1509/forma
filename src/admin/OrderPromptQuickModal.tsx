"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, RefreshCw, Sparkles, X } from "lucide-react";

interface PromptRecord {
  id?: string;
  version?: number;
  source?: string;
  content: string;
}

export function QuickCopyPromptButton({
  orderId,
  className = "",
  label = "Copy A–Z",
}: {
  orderId: string;
  className?: string;
  label?: string;
}) {
  const [loading, setLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  async function handleQuickCopy() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/prompt`);
      const data = (await res.json()) as { prompt?: PromptRecord };
      if (data.prompt?.content) {
        await navigator.clipboard.writeText(data.prompt.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleQuickCopy}
      disabled={loading}
      title="Copy full A-to-Z build prompt for this client order"
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
        copied
          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
          : "border-[#FF5A1F]/30 bg-[#FFF3EE] text-[#CC3D0B] hover:bg-[#FFE5DA]"
      } ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      <span>{loading ? "Loading..." : copied ? "Copied!" : label}</span>
    </button>
  );
}

export function OrderPromptQuickModal({
  orderId,
  orderCode,
  businessName,
  onClose,
}: {
  orderId: string;
  orderCode: string;
  businessName: string;
  onClose: () => void;
}) {
  const [prompt, setPrompt] = React.useState<PromptRecord | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [regenerating, setRegenerating] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/orders/${orderId}/prompt`);
        const data = (await res.json()) as { prompt?: PromptRecord; error?: string };
        if (!res.ok || !data.prompt) {
          if (active) setError(data.error ?? "Failed to load build prompt.");
        } else if (active) {
          setPrompt(data.prompt);
        }
      } catch {
        if (active) setError("Network error while fetching A-to-Z prompt.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [orderId]);

  async function handleCopy() {
    if (!prompt?.content) return;
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  async function handleRegenerate() {
    setRegenerating(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/prompt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate" }),
      });
      const data = (await res.json()) as { prompt?: PromptRecord; error?: string };
      if (!res.ok || !data.prompt) {
        setError(data.error ?? "Failed to regenerate prompt.");
      } else {
        setPrompt(data.prompt);
      }
    } finally {
      setRegenerating(false);
    }
  }

  function handleDownload() {
    if (!prompt?.content) return;
    const blob = new Blob([prompt.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${orderCode}-A-to-Z-build-prompt.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B101B]/75 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#0B101B] text-white px-5 py-4 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF7A45]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ready-to-Copy Client Build Prompt (A–Z)</span>
            </div>
            <h3 className="font-display text-lg font-extrabold truncate mt-0.5">
              {businessName} <span className="font-mono text-sm text-slate-400 font-semibold">· {orderCode}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!prompt?.content}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-[#FF5A1F] text-white hover:bg-[#E04810] shadow-sm shadow-[#FF5A1F]/25"
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied Full A–Z Prompt!" : "Copy Ready-to-Use Prompt"}</span>
            </button>

            <button
              type="button"
              onClick={handleRegenerate}
              disabled={regenerating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
              <span>{regenerating ? "Regenerating..." : "Regenerate Latest"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!prompt?.content}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .md</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            {prompt?.version ? (
              <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-mono font-semibold text-slate-700">
                v{prompt.version}
              </span>
            ) : null}
            <Link
              href={`/admin/orders/${orderId}`}
              className="inline-flex items-center gap-1 font-semibold text-[#0B101B] hover:text-[#FF5A1F]"
            >
              <span>Full Order Workspace</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#0F172A] p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Generating complete A–Z build specification from client order...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/50 p-4 text-sm text-rose-200">
              {error}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-100 select-all">
              {prompt?.content}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

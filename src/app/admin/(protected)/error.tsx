"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, LogOut, RefreshCw } from "lucide-react";

export default function AdminErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Admin route error:", error?.message || error);
  }, [error]);

  async function handleResetSession() {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ everywhere: false }),
      });
    } catch {
      // ignore
    }
    window.location.href = "/admin/login";
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[#0B101B]">
            Could not load this Admin view
          </h2>
          <p className="text-xs text-slate-600">
            {error?.message || "A temporary server or session error occurred."}
          </p>
          {error?.digest ? (
            <p className="font-mono text-[11px] text-slate-400">Ref: {error.digest}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B101B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E293B] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload page</span>
          </button>
          <button
            type="button"
            onClick={handleResetSession}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign in again</span>
          </button>
          <Link
            href="/"
            className="text-xs font-semibold text-[#FF7A30] hover:underline px-2 py-1"
          >
            Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}

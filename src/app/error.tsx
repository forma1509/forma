"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Global boundary error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF7A30]/10 text-[#FF7A30]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-[#0B101B]">Something went wrong</h1>
          <p className="text-sm text-slate-600">
            The page encountered an unexpected issue. Please try reloading or head back home.
          </p>
          {error?.digest ? (
            <p className="font-mono text-[11px] text-slate-400 pt-1">Ref: {error.digest}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A30] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#E8590C] transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0B101B] hover:bg-slate-50 transition"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}

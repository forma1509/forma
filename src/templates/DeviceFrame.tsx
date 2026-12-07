import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export function DeviceFrame({
  mode = "browser",
  urlLabel = "yourshop.com.bd",
  children,
  className,
}: {
  mode?: "browser" | "phone";
  urlLabel?: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (mode === "phone") {
    return (
      <div
        className={cn(
          "mx-auto w-full max-w-[360px] rounded-[28px] bg-[#121829] p-2.5 shadow-[0_24px_60px_rgba(18,24,41,0.22)] border border-[#2a334d]",
          className
        )}
      >
        <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-white/20" aria-hidden="true" />
        <div className="rounded-[20px] overflow-hidden bg-white">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(11,16,27,0.10)] overflow-hidden",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 bg-slate-50 border-b border-slate-200/80 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]/80" />
        </div>
        <div className="flex-1 max-w-[220px] mx-auto flex items-center justify-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 truncate">
          <Lock className="h-3 w-3 text-emerald-600 shrink-0" aria-hidden="true" />
          <span className="truncate">{urlLabel}</span>
        </div>
        <div className="w-8" aria-hidden="true" />
      </div>
      <div>{children}</div>
    </div>
  );
}

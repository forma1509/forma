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
          "mx-auto w-full max-w-[390px] rounded-[38px] bg-[#0B1020] p-2.5 shadow-[0_40px_80px_-30px_rgba(18,24,41,0.55)] ring-1 ring-black/40",
          className
        )}
      >
        <div className="mx-auto mb-2 mt-0.5 h-5 w-24 rounded-full bg-black" aria-hidden="true" />
        <div className="rounded-[30px] overflow-hidden bg-white">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-[18px] bg-white border border-black/10 shadow-[0_40px_90px_-40px_rgba(18,24,41,0.45)] overflow-hidden",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 bg-[#F3F2EE] border-b border-black/5 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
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

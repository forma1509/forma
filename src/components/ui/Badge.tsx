import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "orange" | "navy" | "success" | "muted";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#F5F3F0] text-[#121829] border border-[#e5e2db]",
    orange: "bg-[#E8590C]/10 text-[#b84406] border border-[#E8590C]/25",
    navy: "bg-[#121829] text-white border border-[#121829]",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    muted: "bg-slate-100 text-[#5A6175] border border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-tight",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

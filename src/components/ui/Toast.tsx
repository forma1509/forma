"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastProps {
  open: boolean;
  message: string;
  variant?: "success" | "error" | "info";
  onClose: () => void;
}

export function Toast({ open, message, variant = "info", onClose }: ToastProps) {
  React.useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(timer);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto z-50 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border max-w-sm",
        variant === "success" && "bg-[#121829] text-white border-[#121829]",
        variant === "error" && "bg-red-700 text-white border-red-800",
        variant === "info" && "bg-white text-[#121829] border-[#d6d3cb]"
      )}
    >
      {variant === "error" ? (
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF7A33]" aria-hidden="true" />
      )}
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg opacity-80 hover:opacity-100 cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

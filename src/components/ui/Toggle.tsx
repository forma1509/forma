"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
}: ToggleProps) {
  const generatedId = React.useId();
  const toggleId = id ?? generatedId;

  return (
    <div className="flex items-center justify-between gap-4 min-h-[44px]">
      <label htmlFor={toggleId} className="cursor-pointer select-none">
        <span className="block text-sm font-semibold text-[#121829]">{label}</span>
        {description ? <span className="block text-xs text-[#5A6175]">{description}</span> : null}
      </label>
      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8590C] disabled:opacity-50",
          checked ? "bg-[#E8590C]" : "bg-[#d6d3cb]"
        )}
      >
        <span
          className={cn(
            "pointer-events-none block h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}

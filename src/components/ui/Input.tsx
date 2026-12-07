import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label htmlFor={inputId} className="block text-sm font-semibold text-[#121829]">
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#121829] placeholder:text-[#5A6175]/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#E8590C]",
            error ? "border-red-600" : "border-[#d6d3cb] hover:border-[#5A6175]",
            className
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[#5A6175]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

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
            "min-h-[48px] w-full rounded-xl border bg-white px-4 py-2.5 text-[15px] text-[#121829] placeholder:text-slate-400 transition focus:outline-none focus:border-[#FF7A30] focus:ring-4 focus:ring-[#FF7A30]/15",
            error ? "border-red-600" : "border-[#E7E6E1] hover:border-[#cfcec8]",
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

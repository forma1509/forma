import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  label: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentIndex: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({ steps, currentIndex, onStepClick, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn("w-full max-w-full overflow-x-auto pb-1", className)}>
      <ol className="flex items-center gap-2 min-w-max">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const clickable = Boolean(onStepClick) && index <= currentIndex;

          return (
            <li key={step.id} className="flex items-center gap-2">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick?.(index)}
                className={cn(
                  "min-h-[44px] inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8590C]",
                  isCurrent && "bg-[#121829] text-white",
                  isCompleted && "bg-[#E8590C]/10 text-[#b84406]",
                  !isCurrent && !isCompleted && "bg-white text-[#5A6175] border border-[#e5e2db]",
                  clickable ? "cursor-pointer" : "cursor-default"
                )}
                aria-current={isCurrent ? "step" : undefined}
              >
                <span
                  className={cn(
                    "inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold",
                    isCurrent && "bg-[#FF7A33] text-[#121829]",
                    isCompleted && "bg-[#E8590C] text-white",
                    !isCurrent && !isCompleted && "bg-[#F5F3F0] text-[#5A6175]"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                </span>
                <span>{step.label}</span>
              </button>
              {index < steps.length - 1 ? (
                <span className="h-px w-4 bg-[#d6d3cb]" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

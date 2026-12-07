import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  interactive?: boolean;
}

export function Card({ className, padded = true, interactive = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-[#e5e2db] shadow-[0_8px_28px_rgba(18,24,41,0.05)]",
        interactive &&
          "transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(18,24,41,0.09)] hover:border-[#d6d0c4]",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    />
  );
}

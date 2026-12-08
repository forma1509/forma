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
        "rounded-[22px] bg-white border border-[#E7E6E1] shadow-[0_1px_2px_rgba(18,24,41,0.04)]",
        interactive &&
          "transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(18,24,41,0.25)] hover:border-[#d9d8d2]",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    />
  );
}

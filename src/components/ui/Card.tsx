import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({ className, padded = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-[#e5e2db] shadow-[0_8px_24px_rgba(18,24,41,0.05)]",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    />
  );
}

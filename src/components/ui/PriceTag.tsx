import * as React from "react";
import type { Locale } from "@/i18n";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";

export interface PriceTagProps {
  amount: number;
  locale: Locale;
  prefix?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PriceTag({ amount, locale, prefix, size = "md", className }: PriceTagProps) {
  const sizes: Record<NonNullable<PriceTagProps["size"]>, string> = {
    sm: "text-sm font-bold",
    md: "text-lg font-extrabold",
    lg: "text-2xl sm:text-3xl font-extrabold",
  };

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 text-[#121829] tabular-nums", className)}>
      {prefix ? <span className="text-xs font-medium text-[#5A6175]">{prefix}</span> : null}
      <span className={sizes[size]}>{formatPrice(amount, locale)}</span>
    </span>
  );
}

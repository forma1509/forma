import type { Locale } from "./types";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatNumber(amount: number, locale: Locale): string {
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));

  return locale === "bn" ? toBanglaDigits(formatted) : formatted;
}

export function formatPrice(amount: number, locale: Locale): string {
  return `৳${formatNumber(amount, locale)}`;
}

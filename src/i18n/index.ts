import { bn } from "./bn";
import { en } from "./en";
import type { Dictionary, Locale } from "./types";

export const DEFAULT_LOCALE: Locale = "bn";
export const LOCALE_COOKIE = "forma_locale";

export function isValidLocale(value: unknown): value is Locale {
  return value === "bn" || value === "en";
}

export function getDictionary(locale: Locale): Dictionary {
  return locale === "en" ? en : bn;
}

export type { Dictionary, Locale };

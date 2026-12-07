"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  getDictionary,
  isValidLocale,
  LOCALE_COOKIE,
  type Dictionary,
  type Locale,
} from "@/i18n";

interface LanguageContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_COOKIE);
      if (isValidLocale(saved) && saved !== locale) {
        document.cookie = `${LOCALE_COOKIE}=${saved}; path=/; max-age=31536000; SameSite=Lax`;
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [locale]);

  const setLocale = React.useCallback(
    (next: Locale) => {
      setLocaleState(next);
      document.documentElement.lang = next;
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      try {
        window.localStorage.setItem(LOCALE_COOKIE, next);
      } catch {
        // Ignore storage failures.
      }
      router.refresh();
    },
    [router]
  );

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "bn" ? "en" : "bn");
  }, [locale, setLocale]);

  const value = React.useMemo(
    () => ({
      locale,
      dict: getDictionary(locale),
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, toggleLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

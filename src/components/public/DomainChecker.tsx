"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Loader2,
  Search,
  Sparkles,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { cn } from "@/lib/utils";
import type { DomainCheckResult } from "@/app/api/domains/check/route";

const SAMPLE_IDEAS = ["dhakawear", "glowstudio", "freshbites", "techpara"];

export function DomainChecker({
  variant = "section",
  initialQuery = "",
  onSelectDomain,
  selectedDomain,
}: {
  variant?: "section" | "compact" | "bare";
  initialQuery?: string;
  onSelectDomain?: (domain: string) => void;
  selectedDomain?: string;
}) {
  const { locale } = useLanguage();
  const [query, setQuery] = React.useState(initialQuery);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [searchedBase, setSearchedBase] = React.useState<string | null>(null);
  const [results, setResults] = React.useState<DomainCheckResult[]>([]);
  const [alternatives, setAlternatives] = React.useState<DomainCheckResult[]>([]);

  React.useEffect(() => {
    if (initialQuery && !searchedBase) {
      setQuery(initialQuery);
    }
  }, [initialQuery, searchedBase]);

  async function runCheck(rawInput?: string) {
    const term = (rawInput ?? query).trim();
    if (!term) return;
    if (rawInput) setQuery(rawInput);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/domains/check?q=${encodeURIComponent(term)}`);
      const data = (await res.json()) as {
        query?: string;
        results?: DomainCheckResult[];
        alternatives?: DomainCheckResult[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not check domain right now.");
      } else {
        setSearchedBase(data.query ?? term);
        setResults(data.results ?? []);
        setAlternatives(data.alternatives ?? []);
      }
    } catch {
      setError(
        locale === "bn"
          ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।"
          : "Network error checking availability. Please retry."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleClaimDomain(domain: string) {
    try {
      window.localStorage.setItem("forma_preferred_domain", domain);
    } catch {
      // Ignore storage failures
    }
    if (onSelectDomain) {
      onSelectDomain(domain);
    }
  }

  if (variant === "compact") {
    return (
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
            <Globe className="h-3.5 w-3.5 text-[#FF7A30]" aria-hidden="true" />
            <span>
              {locale === "bn" ? "লাইভ ডোমেইন অ্যাভেইলেবিলিটি চেক" : "Live domain availability checker"}
            </span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">RDAP + DNS</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void runCheck();
              }
            }}
            placeholder={locale === "bn" ? "যেমন: myshop বা myshop.com" : "e.g. myshop or myshop.com"}
            className="min-h-[38px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-[#0F172A] focus:border-[#FF7A30] focus:outline-none"
          />
          <button
            type="button"
            disabled={loading || !query.trim()}
            onClick={() => void runCheck()}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer transition"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            <span>{locale === "bn" ? "চেক" : "Check"}</span>
          </button>
        </div>

        {error ? <p className="text-xs text-rose-600 font-medium">{error}</p> : null}

        {results.length > 0 ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {results.slice(0, 4).map((r) => {
              const isSelected = selectedDomain?.toLowerCase() === r.domain.toLowerCase();
              return (
                <div
                  key={r.domain}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs bg-white",
                    r.status === "available"
                      ? isSelected
                        ? "border-emerald-500 ring-1 ring-emerald-500/30"
                        : "border-emerald-200"
                      : "border-slate-200 opacity-75"
                  )}
                >
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-[#0F172A] truncate">{r.domain}</p>
                    <p
                      className={cn(
                        "text-[10px] font-semibold",
                        r.status === "available"
                          ? "text-emerald-700"
                          : r.status === "taken"
                            ? "text-slate-500"
                            : "text-amber-600"
                      )}
                    >
                      {r.status === "available"
                        ? locale === "bn"
                          ? "খালি আছে"
                          : "Available"
                        : r.status === "taken"
                          ? locale === "bn"
                            ? "ব্যবহৃত"
                            : "Taken"
                          : "Confirm"}
                    </p>
                  </div>
                  {r.status === "available" && onSelectDomain ? (
                    <button
                      type="button"
                      onClick={() => handleClaimDomain(r.domain)}
                      className={cn(
                        "shrink-0 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer transition",
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      )}
                    >
                      {isSelected ? "Selected ✓" : locale === "bn" ? "বেছে নিন" : "Use"}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }

  const bare = variant === "bare";
  return (
    <section
      id={bare ? undefined : "domain-checker"}
      className={bare ? "relative" : "relative py-12 sm:py-16 border-b border-slate-200/70 bg-gradient-to-b from-[#EEF4FA] via-[#F5F8FC] to-white"}
    >
      <div className={bare ? "" : "mx-auto max-w-7xl px-4 sm:px-6"}>
        <div className={bare ? "p-4 sm:p-6 space-y-5" : "rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.12)] space-y-6"}>
          <div className={bare ? "flex flex-col gap-4" : "flex flex-col lg:flex-row lg:items-end justify-between gap-6"}>
            <div className={bare ? "hidden" : "space-y-2 max-w-xl"}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E8] border border-[#FFD9C2] px-3 py-1 text-[11px] font-bold text-[#9A3412]">
                <Globe className="h-3.5 w-3.5 text-[#FF7A30]" aria-hidden="true" />
                <span>
                  {locale === "bn"
                    ? "লাইভ ডোমেইন চেকার • ফ্রি Pro/Ultra প্যাকেজে"
                    : "Live Domain Checker • Free in Pro & Ultra"}
                </span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {locale === "bn"
                  ? "আপনার ব্যবসার ডোমেইন নাম খালি আছে কি না দেখুন"
                  : "Find an available custom domain for your store"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {locale === "bn"
                  ? "আপনার ব্র্যান্ড বা শপের নাম লিখুন — সাথে সাথে .com, .com.bd, .store এবং .shop ডোমেইন অ্যাভেইলেবিলিটি দেখুন।"
                  : "Search your brand name to instantly check .com, .com.bd, .store, .shop, and .net availability via live registry lookup."}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runCheck();
              }}
              className={bare ? "w-full space-y-3" : "w-full lg:max-w-lg space-y-2.5"}
            >
              <div className="flex flex-col sm:flex-row gap-2 rounded-2xl border border-slate-200 bg-slate-50/90 p-1.5 focus-within:border-[#FF7A30] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#FF7A30]/15 transition-all">
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "যেমন: aarongcrafts বা techhub.com"
                        : "Enter shop name or domain (e.g. aarongcrafts)"
                    }
                    aria-label="Check domain availability"
                    className="min-h-[44px] w-full bg-transparent pl-9 pr-3 text-sm font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A30] px-5 text-sm font-bold text-white hover:bg-[#E8590C] disabled:opacity-50 transition cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{locale === "bn" ? "খোঁজা হচ্ছে..." : "Checking..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{locale === "bn" ? "ডোমেইন খুঁজুন" : "Check availability"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <span>{locale === "bn" ? "উদাহরণ:" : "Try:"}</span>
                {SAMPLE_IDEAS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => void runCheck(sample)}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 hover:border-[#FF7A30] hover:text-[#C2410C] transition cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-2xl border border-slate-200/70 bg-slate-100/70 animate-pulse"
                />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {locale === "bn"
                    ? `"${searchedBase}" এর জন্য লাইভ রেজাল্ট:`
                    : `Live domain results for "${searchedBase}":`}
                </span>
                <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                  {results.filter((r) => r.status === "available").length}{" "}
                  {locale === "bn" ? "টি অ্যাভেইলেবল" : "available now"}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((item) => {
                  const isAvailable = item.status === "available";
                  const isTaken = item.status === "taken";
                  const buildHref = `/templates?domain=${encodeURIComponent(item.domain)}&shop=${encodeURIComponent(searchedBase ?? "")}`;

                  return (
                    <div
                      key={item.domain}
                      className={cn(
                        "rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3",
                        isAvailable
                          ? "border-emerald-200/90 bg-gradient-to-br from-emerald-50/55 via-white to-orange-50/40 shadow-xs hover:shadow-md"
                          : "border-slate-200/80 bg-slate-50/70 opacity-85"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                            {item.domain}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{item.note}</p>
                        </div>
                        {isAvailable ? (
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>{locale === "bn" ? "খালি আছে" : "Available"}</span>
                          </span>
                        ) : isTaken ? (
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            <XCircle className="h-3 w-3" aria-hidden="true" />
                            <span>{locale === "bn" ? "ব্যবহৃত" : "Taken"}</span>
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            <HelpCircle className="h-3 w-3" aria-hidden="true" />
                            <span>Verify</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                        <span className="text-[11px] font-semibold text-slate-600">
                          {item.includedInPro
                            ? locale === "bn"
                              ? `Pro/Ultra-তে ফ্রি · +৳${item.addonPrice}`
                              : `Free in Pro · +৳${item.addonPrice.toLocaleString()} Basic`
                            : locale === "bn"
                              ? `+৳${item.addonPrice} ডোমেইন ফি`
                              : `+৳${item.addonPrice.toLocaleString()} setup`}
                        </span>
                        {isAvailable ? (
                          <Link
                            href={buildHref}
                            onClick={() => handleClaimDomain(item.domain)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#FF7A30] transition-colors"
                          >
                            <span>{locale === "bn" ? "স্টোর শুরু করুন" : "Use Domain"}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {alternatives.length > 0 ? (
                <div className="rounded-2xl border border-orange-200/80 bg-orange-50/50 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-950">
                    <Sparkles className="h-4 w-4 text-[#FF7A30] shrink-0" aria-hidden="true" />
                    <span>
                      {locale === "bn"
                        ? ".com নেওয়া হয়ে গেছে — খালি থাকা বিকল্প ডোমেইন:"
                        : ".com is taken — available .com alternatives ready now:"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {alternatives.map((alt) => (
                      <Link
                        key={alt.domain}
                        href={`/templates?domain=${encodeURIComponent(alt.domain)}&shop=${encodeURIComponent(searchedBase ?? "")}`}
                        onClick={() => handleClaimDomain(alt.domain)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white border border-emerald-200 px-3 py-1 text-xs font-mono font-bold text-emerald-800 hover:bg-emerald-50 transition"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        <span>{alt.domain}</span>
                        <ArrowRight className="h-3 w-3 opacity-60" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

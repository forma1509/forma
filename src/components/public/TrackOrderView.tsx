"use client";

import * as React from "react";
import { CheckCircle2, ExternalLink, Search } from "lucide-react";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Badge, Button, Card, Input, PriceTag } from "@/components/ui";
import { trackOrderSchema } from "@/lib/schemas";

interface TrackedOrderResult {
  order_code: string;
  business_name: string;
  status: string;
  payment_status: string;
  total: number;
  advance_amount: number;
  live_site_url: string | null;
  created_at: string;
  history: Array<{ to_status: string; created_at: string }>;
}

const ORDERED_STATUSES = [
  "new",
  "payment_pending",
  "advance_verified",
  "in_progress",
  "review",
  "delivered",
];

export function TrackOrderView() {
  const { locale, dict } = useLanguage();
  const [orderCode, setOrderCode] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [result, setResult] = React.useState<TrackedOrderResult | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setResult(null);

    const parsed = trackOrderSchema.safeParse({ orderCode, phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? dict.track.notFound);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json()) as { error?: string; order?: TrackedOrderResult };
      if (!response.ok || !data.order) {
        setError(
          response.status === 429
            ? dict.track.rateLimited
            : data.error && data.error !== "not_found"
              ? data.error
              : dict.track.notFound
        );
        return;
      }

      setResult(data.order);
    } catch {
      setError(dict.track.notFound);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = result ? ORDERED_STATUSES.indexOf(result.status) : -1;

  return (
    <section className="mx-auto max-w-2xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="space-y-2">
        <Badge variant="orange">{dict.track.badge}</Badge>
        <h1 className="text-3xl font-extrabold text-[#121829]">{dict.track.title}</h1>
        <p className="text-sm sm:text-base text-[#5A6175]">{dict.track.subtitle}</p>
      </div>

      <Card>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label={dict.track.orderCodeLabel}
            placeholder={dict.track.orderCodePlaceholder}
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            required
          />
          <Input
            label={dict.track.phoneLabel}
            placeholder={dict.track.phonePlaceholder}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          {error ? (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? dict.track.checking : dict.track.submitBtn}</span>
          </Button>
        </form>
      </Card>

      {result ? (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e2db] pb-3">
            <div>
              <p className="text-xs font-semibold text-[#5A6175]">{dict.track.resultTitle}</p>
              <h2 className="text-xl font-extrabold text-[#121829]">{result.order_code}</h2>
            </div>
            <Badge variant="orange">
              {dict.track.statuses[result.status] ?? result.status}
            </Badge>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5A6175]">{dict.track.businessLabel}</dt>
              <dd className="font-bold text-[#121829] mt-0.5">{result.business_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A6175]">{dict.track.paymentLabel}</dt>
              <dd className="font-bold text-[#121829] mt-0.5">
                {dict.track.paymentStatuses[result.payment_status] ?? result.payment_status}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A6175]">{dict.track.totalLabel}</dt>
              <dd className="mt-0.5">
                <PriceTag amount={result.total} locale={locale} size="sm" />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A6175]">{dict.track.advanceLabel}</dt>
              <dd className="mt-0.5">
                <PriceTag amount={result.advance_amount} locale={locale} size="sm" />
              </dd>
            </div>
          </dl>

          {result.status !== "cancelled" ? (
            <ol className="space-y-2.5 pt-2 border-t border-[#e5e2db]">
              {ORDERED_STATUSES.map((st, idx) => {
                const done = currentIdx >= idx;
                return (
                  <li key={st} className="flex items-center gap-2.5 text-sm">
                    <CheckCircle2
                      className={
                        done ? "h-4 w-4 text-[#E8590C] shrink-0" : "h-4 w-4 text-[#d6d3cb] shrink-0"
                      }
                      aria-hidden="true"
                    />
                    <span className={done ? "font-semibold text-[#121829]" : "text-[#5A6175]"}>
                      {dict.track.statuses[st] ?? st}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : null}

          {result.live_site_url ? (
            <div className="rounded-xl bg-[#F5F3F0] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#5A6175]">{dict.track.liveSiteLabel}</p>
                <p className="text-sm font-bold text-[#121829] truncate">{result.live_site_url}</p>
              </div>
              <a
                href={result.live_site_url}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#121829] px-4 text-xs font-bold text-white"
              >
                <span>{dict.track.openSite}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : null}
        </Card>
      ) : null}
    </section>
  );
}

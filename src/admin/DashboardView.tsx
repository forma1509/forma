"use client";

import * as React from "react";
import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { formatPrice } from "@/i18n/format";
import { QuickCopyPromptButton, OrderPromptQuickModal } from "./OrderPromptQuickModal";

export interface DashboardMetrics {
  newToday: number;
  awaitingPayment: number;
  inProgress: number;
  deliveredThisMonth: number;
  advanceRevenue: number;
  totalRevenue: number;
  dailyCounts: Array<{ date: string; count: number }>;
  topTemplates: Array<{ name: string; count: number }>;
  topAddons: Array<{ name: string; count: number }>;
  latestOrders: Array<{
    id: string;
    order_code: string;
    customer_name: string;
    business_name: string;
    total: number;
    advance_amount: number;
    payment_status: string;
    status: string;
    created_at: string;
  }>;
}

export function DashboardView({ metrics }: { metrics: DashboardMetrics }) {
  const [promptOrder, setPromptOrder] = React.useState<{
    id: string;
    orderCode: string;
    businessName: string;
  } | null>(null);
  const maxDayCount = Math.max(1, ...metrics.dailyCounts.map((d) => d.count));

  return (
    <div className="space-y-6">
      {promptOrder ? (
        <OrderPromptQuickModal
          orderId={promptOrder.id}
          orderCode={promptOrder.orderCode}
          businessName={promptOrder.businessName}
          onClose={() => setPromptOrder(null)}
        />
      ) : null}

      <div className="rounded-2xl bg-[#0B101B] text-white p-6 border border-white/10 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF7A45]">
            Forma Studio Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">Operations & Revenue</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Monitor incoming storefront orders, verify bKash / Nagad TrxID proofs, and copy A–Z build prompts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/orders"
            className="rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#E04810] transition shadow-sm shadow-[#FF5A1F]/25"
          >
            All Orders & A–Z Prompts
          </Link>
          <Link
            href="/admin/coupons"
            className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition"
          >
            Coupons & Discounts
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">New orders today</p>
          <p className="text-2xl font-extrabold text-[#121829]">{metrics.newToday}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">Awaiting payment check</p>
          <p className="text-2xl font-extrabold text-[#E8590C]">{metrics.awaitingPayment}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">In progress</p>
          <p className="text-2xl font-extrabold text-[#121829]">{metrics.inProgress}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">Delivered this month</p>
          <p className="text-2xl font-extrabold text-emerald-700">{metrics.deliveredThisMonth}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">Advance received</p>
          <p className="text-2xl font-extrabold text-[#121829]">
            {formatPrice(metrics.advanceRevenue, "en")}
          </p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-semibold text-[#5A6175]">Total order value</p>
          <p className="text-2xl font-extrabold text-[#121829]">
            {formatPrice(metrics.totalRevenue, "en")}
          </p>
        </Card>
      </div>

      {/* 30-day chart + Top Templates / Add-ons */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#121829]">Orders (Last 30 days)</h2>
            <span className="text-xs text-[#5A6175]">Daily count</span>
          </div>
          <div className="h-40 flex items-end gap-1 pt-4 border-b border-[#e5e2db]">
            {metrics.dailyCounts.map((day) => {
              const heightPct = Math.round((day.count / maxDayCount) * 100);
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count}`}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <div
                    className="w-full rounded-t bg-[#E8590C]/80 group-hover:bg-[#E8590C] transition-all min-h-[3px]"
                    style={{ height: `${Math.max(4, heightPct)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] text-[#5A6175]">
            <span>{metrics.dailyCounts[0]?.date}</span>
            <span>{metrics.dailyCounts[metrics.dailyCounts.length - 1]?.date}</span>
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-3">
            <h2 className="text-base font-extrabold text-[#121829]">Top templates</h2>
            {metrics.topTemplates.length === 0 ? (
              <p className="text-xs text-[#5A6175]">No orders yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {metrics.topTemplates.map((t) => (
                  <li key={t.name} className="flex items-center justify-between">
                    <span className="font-semibold text-[#121829]">{t.name}</span>
                    <Badge variant="default">{t.count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-extrabold text-[#121829]">Top add-ons</h2>
            {metrics.topAddons.length === 0 ? (
              <p className="text-xs text-[#5A6175]">No paid add-ons ordered yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {metrics.topAddons.map((a) => (
                  <li key={a.name} className="flex items-center justify-between">
                    <span className="font-semibold text-[#121829]">{a.name}</span>
                    <Badge variant="orange">{a.count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Latest 10 Orders */}
      <Card className="space-y-4 !rounded-2xl !border-slate-200/80 !shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0B101B]">Latest 10 orders & Quick A–Z Prompts</h2>
            <p className="text-xs text-slate-500">One-click copy or preview full client build specification from any row.</p>
          </div>
          <Link href="/admin/orders" className="text-xs font-bold text-[#FF5A1F] hover:underline">
            View all →
          </Link>
        </div>
        {metrics.latestOrders.length === 0 ? (
          <p className="text-sm text-slate-500">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Business</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5 pr-3">Payment</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">A–Z Prompt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.latestOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-3 font-bold">
                      <Link href={`/admin/orders/${o.id}`} className="text-[#FF5A1F] hover:underline">
                        {o.order_code}
                      </Link>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#0B101B]">{o.business_name}</td>
                    <td className="py-3 pr-3 text-slate-600">{o.customer_name}</td>
                    <td className="py-3 pr-3 font-bold text-[#0B101B]">{formatPrice(o.total, "en")}</td>
                    <td className="py-3 pr-3">
                      <Badge variant={o.payment_status === "verified" ? "success" : "default"}>
                        {o.payment_status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant="navy">{o.status}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <QuickCopyPromptButton orderId={o.id} />
                        <button
                          type="button"
                          onClick={() =>
                            setPromptOrder({
                              id: o.id,
                              orderCode: o.order_code,
                              businessName: o.business_name,
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

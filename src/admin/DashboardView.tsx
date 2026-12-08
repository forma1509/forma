"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleDollarSign, Clock, Hammer, PackageCheck, ShoppingCart, Wallet } from "lucide-react";
import { formatPrice } from "@/i18n/format";
import { QuickCopyPromptButton, OrderPromptQuickModal } from "./OrderPromptQuickModal";
import { PageHeader, Panel, StatusPill } from "./ui";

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

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function shortDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function DashboardView({ metrics }: { metrics: DashboardMetrics }) {
  const [promptOrder, setPromptOrder] = React.useState<{ id: string; orderCode: string; businessName: string } | null>(null);
  const [hover, setHover] = React.useState<number | null>(null);
  const [hello, setHello] = React.useState("Welcome back");
  React.useEffect(() => setHello(greeting()), []);
  const maxDay = Math.max(1, ...metrics.dailyCounts.map((d) => d.count));
  const total30 = metrics.dailyCounts.reduce((s, d) => s + d.count, 0);
  const maxTpl = Math.max(1, ...metrics.topTemplates.map((t) => t.count));

  const kpis = [
    { label: "New today", value: String(metrics.newToday), icon: ShoppingCart, tint: "#FF7A30", href: "/admin/orders" },
    { label: "Payment to check", value: String(metrics.awaitingPayment), icon: Clock, tint: "#D97706", href: "/admin/payments", alert: metrics.awaitingPayment > 0 },
    { label: "In progress", value: String(metrics.inProgress), icon: Hammer, tint: "#2563EB", href: "/admin/orders" },
    { label: "Delivered this month", value: String(metrics.deliveredThisMonth), icon: PackageCheck, tint: "#059669", href: "/admin/orders" },
  ];

  return (
    <div>
      {promptOrder ? (
        <OrderPromptQuickModal orderId={promptOrder.id} orderCode={promptOrder.orderCode} businessName={promptOrder.businessName} onClose={() => setPromptOrder(null)} />
      ) : null}

      <PageHeader
        title={`${hello} 👋`}
        description="Here’s what’s happening with Forma orders today."
        actions={
          <>
            <Link href="/admin/coupons" className="h-10 inline-flex items-center rounded-xl border border-[#E7E6E1] bg-white px-4 text-[13px] font-semibold hover:border-slate-300">
              Coupons
            </Link>
            <Link href="/admin/orders" className="h-10 inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A30] px-4 text-[13px] font-bold text-white hover:bg-[#E8590C] shadow-[0_8px_20px_-10px_rgba(255,122,48,.9)]">
              All orders <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="group rounded-[18px] bg-white border border-[#E7E6E1] p-5 hover:border-[#d9d8d2] hover:shadow-[0_16px_40px_-24px_rgba(18,24,41,.3)] transition">
            <div className="flex items-start justify-between">
              <span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${k.tint}14`, color: k.tint }}>
                <k.icon className="h-5 w-5" />
              </span>
              {k.alert ? <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" /> : <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition" />}
            </div>
            <p className="mt-4 text-[30px] font-extrabold tracking-tight leading-none">{k.value}</p>
            <p className="mt-1.5 text-[13px] text-slate-500">{k.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        {/* Chart */}
        <Panel
          title="Orders · last 30 days"
          action={<span className="text-[13px] text-slate-500"><b className="text-[#121829]">{total30}</b> orders</span>}
        >
          <div className="relative h-52 flex items-end gap-[3px]" onMouseLeave={() => setHover(null)}>
            {[0.25, 0.5, 0.75, 1].map((g) => (
              <span key={g} className="absolute inset-x-0 border-t border-dashed border-[#EFEEEA]" style={{ bottom: `${g * 100}%` }} />
            ))}
            {metrics.dailyCounts.map((d, i) => {
              const h = (d.count / maxDay) * 100;
              const active = hover === i;
              return (
                <div key={d.date} className="relative flex-1 h-full flex items-end cursor-default" onMouseEnter={() => setHover(i)}>
                  <div
                    className="w-full rounded-t-[4px] transition-all"
                    style={{
                      height: `${Math.max(d.count ? 6 : 2, h)}%`,
                      background: d.count ? (active ? "#E8590C" : "linear-gradient(180deg,#FF9A5C,#FF7A30)") : "#EFEEEA",
                    }}
                  />
                  {active ? (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#121829] px-2.5 py-1.5 text-[11.5px] font-semibold text-white shadow-lg z-10">
                      {shortDate(d.date)} · {d.count} order{d.count === 1 ? "" : "s"}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[11.5px] text-slate-400">
            <span>{shortDate(metrics.dailyCounts[0]?.date ?? "")}</span>
            <span>Today</span>
          </div>
        </Panel>

        {/* Revenue */}
        <div className="grid gap-4">
          <div className="relative overflow-hidden rounded-[18px] bg-[#121829] p-5 text-white">
            <div className="absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#FF7A30]/30 blur-3xl" />
            <div className="relative flex items-center gap-2 text-[13px] text-white/60">
              <CircleDollarSign className="h-4 w-4 text-[#FF7A30]" /> Total order value
            </div>
            <p className="relative mt-2 text-[32px] font-extrabold tracking-tight">{formatPrice(metrics.totalRevenue, "en")}</p>
            <p className="relative text-[12.5px] text-white/45">All non-cancelled orders</p>
          </div>
          <div className="rounded-[18px] bg-white border border-[#E7E6E1] p-5">
            <div className="flex items-center gap-2 text-[13px] text-slate-500">
              <Wallet className="h-4 w-4 text-emerald-600" /> Advance received
            </div>
            <p className="mt-2 text-[28px] font-extrabold tracking-tight">{formatPrice(metrics.advanceRevenue, "en")}</p>
            <div className="mt-3 h-2 rounded-full bg-[#F1F0EC] overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${metrics.totalRevenue ? Math.min(100, (metrics.advanceRevenue / metrics.totalRevenue) * 100) : 0}%` }} />
            </div>
            <p className="mt-2 text-[12px] text-slate-400">
              {metrics.totalRevenue ? Math.round((metrics.advanceRevenue / metrics.totalRevenue) * 100) : 0}% of order value collected
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        {/* Latest orders */}
        <Panel
          title="Latest orders"
          action={
            <Link href="/admin/orders" className="text-[13px] font-semibold text-[#C2410C] hover:underline">
              View all
            </Link>
          }
          bodyClassName="p-0 pt-3"
        >
          {metrics.latestOrders.length === 0 ? (
            <p className="px-5 pb-6 text-[14px] text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="text-[11.5px] uppercase tracking-wide text-slate-400 border-b border-[#F1F0EC]">
                    <th className="py-2.5 pl-5 pr-3 font-semibold">Order</th>
                    <th className="py-2.5 pr-3 font-semibold">Customer</th>
                    <th className="py-2.5 pr-3 font-semibold">Total</th>
                    <th className="py-2.5 pr-3 font-semibold">Payment</th>
                    <th className="py-2.5 pr-3 font-semibold">Status</th>
                    <th className="py-2.5 pr-5 text-right font-semibold">Prompt</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.latestOrders.map((o) => (
                    <tr key={o.id} className="border-b border-[#F5F4F0] last:border-0 hover:bg-[#FAFAF7] transition-colors">
                      <td className="py-3.5 pl-5 pr-3">
                        <Link href={`/admin/orders/${o.id}`} className="font-mono text-[12.5px] font-bold text-[#121829] hover:text-[#C2410C] whitespace-nowrap">
                          {o.order_code}
                        </Link>
                        <p className="text-[12px] text-slate-400">{shortDate(o.created_at)}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-[#121829] truncate max-w-[180px]">{o.business_name}</p>
                        <p className="text-[12px] text-slate-500 truncate max-w-[180px]">{o.customer_name}</p>
                      </td>
                      <td className="py-3.5 pr-3 font-bold whitespace-nowrap">{formatPrice(o.total, "en")}</td>
                      <td className="py-3.5 pr-3"><StatusPill status={o.payment_status} /></td>
                      <td className="py-3.5 pr-3"><StatusPill status={o.status} /></td>
                      <td className="py-3.5 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <QuickCopyPromptButton orderId={o.id} />
                          <button
                            type="button"
                            onClick={() => setPromptOrder({ id: o.id, orderCode: o.order_code, businessName: o.business_name })}
                            className="h-8 rounded-lg border border-[#E7E6E1] bg-white px-2.5 text-[12px] font-semibold text-slate-700 hover:bg-[#FAFAF7] cursor-pointer"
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
        </Panel>

        <div className="grid gap-4 content-start">
          <Panel title="Top templates">
            {metrics.topTemplates.length === 0 ? (
              <p className="text-[13.5px] text-slate-500">No orders yet.</p>
            ) : (
              <ul className="space-y-3.5">
                {metrics.topTemplates.map((t) => (
                  <li key={t.name}>
                    <div className="flex items-center justify-between text-[13.5px]">
                      <span className="font-semibold">{t.name}</span>
                      <span className="text-slate-500">{t.count}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-[#F1F0EC]">
                      <div className="h-full rounded-full bg-[#121829]" style={{ width: `${(t.count / maxTpl) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Top paid add-ons">
            {metrics.topAddons.length === 0 ? (
              <p className="text-[13.5px] text-slate-500">No paid add-ons ordered yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {metrics.topAddons.map((a) => (
                  <li key={a.name} className="flex items-center justify-between text-[13.5px]">
                    <span className="font-semibold">{a.name}</span>
                    <span className="rounded-full bg-[#FFF1E8] px-2 py-0.5 text-[12px] font-bold text-[#C2410C]">{a.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

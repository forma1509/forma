"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Download, Inbox, Search, X } from "lucide-react";
import { formatPrice } from "@/i18n/format";
import { cn } from "@/lib/utils";
import { QuickCopyPromptButton, OrderPromptQuickModal } from "./OrderPromptQuickModal";
import { PageHeader, StatusPill } from "./ui";

export interface AdminOrderRow {
  id: string;
  order_code: string;
  created_at: string;
  customer_name: string;
  phone: string;
  business_name: string;
  template_name: string;
  package_name: string;
  total: number;
  advance_amount: number;
  payment_status: string;
  status: string;
}

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "payment_pending", label: "Payment pending" },
  { value: "advance_verified", label: "Advance verified" },
  { value: "in_progress", label: "In progress" },
  { value: "review", label: "Review" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "unpaid", label: "Unpaid" },
  { value: "submitted", label: "Proof submitted" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
  { value: "pay_later", label: "Pay later" },
];

const fieldCls =
  "h-10 rounded-xl border border-[#E7E6E1] bg-white px-3 text-[13.5px] text-[#121829] outline-none focus:border-[#FF7A30] focus:ring-4 focus:ring-[#FF7A30]/15 transition";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso.slice(0, 10) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function OrdersListView({ orders, templates }: { orders: AdminOrderRow[]; templates: string[] }) {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [paymentFilter, setPaymentFilter] = React.useState("all");
  const [templateFilter, setTemplateFilter] = React.useState("all");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [promptOrder, setPromptOrder] = React.useState<{ id: string; orderCode: string; businessName: string } | null>(null);

  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
  }, []);

  const counts = React.useMemo(() => {
    const m: Record<string, number> = { all: orders.length };
    for (const o of orders) m[o.status] = (m[o.status] ?? 0) + 1;
    return m;
  }, [orders]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.payment_status !== paymentFilter) return false;
      if (templateFilter !== "all" && o.template_name !== templateFilter) return false;
      if (dateFrom && o.created_at.slice(0, 10) < dateFrom) return false;
      if (dateTo && o.created_at.slice(0, 10) > dateTo) return false;
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.business_name.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, paymentFilter, templateFilter, dateFrom, dateTo]);

  const hasFilters = search || paymentFilter !== "all" || templateFilter !== "all" || dateFrom || dateTo;
  const clear = () => {
    setSearch("");
    setPaymentFilter("all");
    setTemplateFilter("all");
    setDateFrom("");
    setDateTo("");
  };
  const openPrompt = (o: AdminOrderRow) => setPromptOrder({ id: o.id, orderCode: o.order_code, businessName: o.business_name });

  return (
    <div>
      {promptOrder ? (
        <OrderPromptQuickModal orderId={promptOrder.id} orderCode={promptOrder.orderCode} businessName={promptOrder.businessName} onClose={() => setPromptOrder(null)} />
      ) : null}

      <PageHeader
        title="Orders"
        description="Every website order, its payment and build status. Copy the A–Z build prompt straight from a row."
        actions={
          <a href="/api/admin/orders/export" className="h-10 inline-flex items-center gap-2 rounded-xl border border-[#E7E6E1] bg-white px-4 text-[13px] font-semibold hover:border-slate-300">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#E7E6E1] -mx-1 px-1">
        {STATUS_TABS.map((t) => {
          const active = statusFilter === t.value;
          const c = counts[t.value] ?? 0;
          if (t.value !== "all" && c === 0 && !active) return null;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setStatusFilter(t.value)}
              className={cn(
                "relative shrink-0 h-11 px-3.5 text-[13.5px] font-semibold flex items-center gap-2 cursor-pointer transition-colors",
                active ? "text-[#121829]" : "text-slate-500 hover:text-[#121829]"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 min-w-[22px] text-center text-[11.5px] font-bold", active ? "bg-[#121829] text-white" : "bg-[#ECEBE6] text-slate-600")}>{c}</span>
              {active ? <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-[#FF7A30]" /> : null}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-col lg:flex-row gap-2.5 lg:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input type="search" placeholder="Search order code, name, business or phone…" value={search} onChange={(e) => setSearch(e.target.value)} className={cn(fieldCls, "w-full pl-10")} />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className={fieldCls} aria-label="Payment">
            {PAYMENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select value={templateFilter} onChange={(e) => setTemplateFilter(e.target.value)} className={cn(fieldCls, "max-w-[200px]")} aria-label="Template">
            <option value="all">All templates</option>
            {templates.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input type="date" aria-label="From date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fieldCls} />
          <input type="date" aria-label="To date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fieldCls} />
          {hasFilters ? (
            <button type="button" onClick={clear} className="h-10 inline-flex items-center gap-1 rounded-xl px-3 text-[13px] font-semibold text-[#C2410C] hover:bg-[#FFF1E8] cursor-pointer">
              <X className="h-4 w-4" /> Clear
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-4 mb-2 text-[12.5px] text-slate-500">
        Showing <b className="text-[#121829]">{filtered.length}</b> of {orders.length} orders
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-[#d9d8d2] bg-white py-16 text-center">
          <Inbox className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 font-bold">No orders found</p>
          <p className="text-[13.5px] text-slate-500">Try a different search or clear the filters.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-[18px] bg-white border border-[#E7E6E1] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="bg-[#FAFAF7]">
                  <tr className="text-[11.5px] uppercase tracking-wide text-slate-400 border-b border-[#EFEEEA]">
                    <th className="py-3 pl-5 pr-3 font-semibold">Order</th>
                    <th className="py-3 pr-3 font-semibold">Customer</th>
                    <th className="py-3 pr-3 font-semibold">Template · Package</th>
                    <th className="py-3 pr-3 font-semibold">Amount</th>
                    <th className="py-3 pr-3 font-semibold">Payment</th>
                    <th className="py-3 pr-3 font-semibold">Status</th>
                    <th className="py-3 pr-5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="group border-b border-[#F5F4F0] last:border-0 hover:bg-[#FAFAF7] transition-colors">
                      <td className="py-3.5 pl-5 pr-3">
                        <Link href={`/admin/orders/${o.id}`} className="font-mono text-[12.5px] font-bold text-[#121829] hover:text-[#C2410C] whitespace-nowrap">
                          {o.order_code}
                        </Link>
                        <p className="text-[12px] text-slate-400">{fmtDate(o.created_at)}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold truncate max-w-[200px]">{o.business_name}</p>
                        <p className="text-[12px] text-slate-500 truncate max-w-[200px]">
                          {o.customer_name} · {o.phone}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-medium truncate max-w-[180px]">{o.template_name}</p>
                        <p className="text-[12px] text-slate-500">{o.package_name}</p>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <p className="font-bold">{formatPrice(o.total, "en")}</p>
                        <p className="text-[12px] text-slate-500">Adv {formatPrice(o.advance_amount, "en")}</p>
                      </td>
                      <td className="py-3.5 pr-3"><StatusPill status={o.payment_status} /></td>
                      <td className="py-3.5 pr-3"><StatusPill status={o.status} /></td>
                      <td className="py-3.5 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <QuickCopyPromptButton orderId={o.id} />
                          <button type="button" onClick={() => openPrompt(o)} className="h-8 rounded-lg border border-[#E7E6E1] bg-white px-2.5 text-[12px] font-semibold text-slate-700 hover:bg-[#F5F4F0] cursor-pointer">
                            Prompt
                          </button>
                          <Link href={`/admin/orders/${o.id}`} className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#121829] hover:bg-[#F5F4F0]" aria-label="Open order">
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((o) => (
              <div key={o.id} className="rounded-[16px] border border-[#E7E6E1] bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono text-[12.5px] font-bold">
                      {o.order_code}
                    </Link>
                    <p className="font-bold truncate">{o.business_name}</p>
                    <p className="text-[12px] text-slate-500 truncate">
                      {o.customer_name} · {o.phone}
                    </p>
                  </div>
                  <StatusPill status={o.status} />
                </div>
                <div className="mt-3 pt-3 border-t border-[#F1F0EC] flex items-center justify-between">
                  <span className="font-bold">{formatPrice(o.total, "en")}</span>
                  <StatusPill status={o.payment_status} />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <QuickCopyPromptButton orderId={o.id} />
                  <button type="button" onClick={() => openPrompt(o)} className="h-8 rounded-lg border border-[#E7E6E1] px-2.5 text-[12px] font-semibold cursor-pointer">
                    Prompt
                  </button>
                  <Link href={`/admin/orders/${o.id}`} className="ml-auto text-[12.5px] font-bold text-[#C2410C]">
                    Open →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

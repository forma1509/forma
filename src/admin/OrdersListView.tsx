"use client";

import * as React from "react";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Badge, Card, Select } from "@/components/ui";
import { formatPrice } from "@/i18n/format";
import { QuickCopyPromptButton, OrderPromptQuickModal } from "./OrderPromptQuickModal";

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

export function OrdersListView({
  orders,
  templates,
}: {
  orders: AdminOrderRow[];
  templates: string[];
}) {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [paymentFilter, setPaymentFilter] = React.useState("all");
  const [templateFilter, setTemplateFilter] = React.useState("all");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [promptOrder, setPromptOrder] = React.useState<{
    id: string;
    orderCode: string;
    businessName: string;
  } | null>(null);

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
            Client Builds & A–Z Prompts
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">Orders & Prompt Queue</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Showing {filtered.length} of {orders.length} client builds · Copy A–Z prompts directly from any row.
          </p>
        </div>
        <a
          href="/api/admin/orders/export"
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 text-xs font-bold text-white hover:bg-white/15 transition"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </a>
      </div>

      <Card className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A6175]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search code, name, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#d6d3cb] bg-white pl-9 pr-3 text-base"
            />
          </div>

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "All statuses" },
              { value: "new", label: "New" },
              { value: "payment_pending", label: "Payment pending" },
              { value: "advance_verified", label: "Advance verified" },
              { value: "in_progress", label: "In progress" },
              { value: "review", label: "Review" },
              { value: "delivered", label: "Delivered" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />

          <Select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            options={[
              { value: "all", label: "All payments" },
              { value: "unpaid", label: "Unpaid" },
              { value: "submitted", label: "Submitted" },
              { value: "verified", label: "Verified" },
              { value: "rejected", label: "Rejected" },
              { value: "pay_later", label: "Pay later" },
            ]}
          />

          <Select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            options={[
              { value: "all", label: "All templates" },
              ...templates.map((t) => ({ value: t, label: t })),
            ]}
          />

          <div className="flex gap-1.5">
            <input
              type="date"
              aria-label="From date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#d6d3cb] px-2 text-xs"
            />
            <input
              type="date"
              aria-label="To date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#d6d3cb] px-2 text-xs"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5e2db] text-xs uppercase text-[#5A6175]">
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">Business</th>
                <th className="py-2 pr-3">Template / Pkg</th>
                <th className="py-2 pr-3">Total / Adv</th>
                <th className="py-2 pr-3">Payment</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">A–Z Prompt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-3 font-extrabold">
                    <Link href={`/admin/orders/${o.id}`} className="text-[#FF5A1F] hover:underline">
                      {o.order_code}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-500">
                    {o.created_at.slice(0, 10)}
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#0B101B]">{o.customer_name}</p>
                    <p className="text-xs text-slate-500">{o.phone}</p>
                  </td>
                  <td className="py-3 pr-3 font-semibold text-[#0B101B]">{o.business_name}</td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-semibold text-[#0B101B]">{o.template_name}</p>
                    <p className="text-slate-500">{o.package_name}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-bold text-[#0B101B]">{formatPrice(o.total, "en")}</p>
                    <p className="text-slate-500">Adv: {formatPrice(o.advance_amount, "en")}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge
                      variant={
                        o.payment_status === "verified"
                          ? "success"
                          : o.payment_status === "submitted"
                            ? "orange"
                            : "default"
                      }
                    >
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

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {filtered.map((o) => (
            <div
              key={o.id}
              className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-white shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <Link href={`/admin/orders/${o.id}`} className="font-extrabold text-[#FF5A1F] hover:underline">
                  {o.order_code}
                </Link>
                <Badge variant="navy">{o.status}</Badge>
              </div>
              <p className="font-bold text-[#0B101B]">{o.business_name}</p>
              <p className="text-xs text-slate-500">
                {o.customer_name} · {o.phone}
              </p>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                <span className="font-bold text-[#0B101B]">{formatPrice(o.total, "en")}</span>
                <Badge variant={o.payment_status === "verified" ? "success" : "orange"}>
                  {o.payment_status}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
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
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  View A–Z
                </button>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="ml-auto text-xs font-bold text-[#0B101B] hover:text-[#FF5A1F]"
                >
                  Open Order →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

import * as React from "react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, { label: string; cls: string; dot: string }> = {
  new: { label: "New", cls: "bg-[#FFF1E8] text-[#C2410C]", dot: "bg-[#FF7A30]" },
  payment_pending: { label: "Payment pending", cls: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  in_progress: { label: "In progress", cls: "bg-blue-50 text-blue-800", dot: "bg-blue-500" },
  review: { label: "In review", cls: "bg-violet-50 text-violet-800", dot: "bg-violet-500" },
  delivered: { label: "Delivered", cls: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
  // payment
  unpaid: { label: "Unpaid", cls: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  submitted: { label: "Proof submitted", cls: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  verified: { label: "Verified", cls: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  matched: { label: "Matched", cls: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  unmatched: { label: "Unmatched", cls: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const s = STATUS_STYLES[status] ?? { label: status.replace(/_/g, " "), cls: "bg-slate-100 text-slate-600", dot: "bg-slate-400" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap capitalize", s.cls, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-tight text-[#121829]">{title}</h1>
        {description ? <p className="mt-1 text-[14px] text-slate-500 max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ title, action, children, className, bodyClassName }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("rounded-[18px] bg-white border border-[#E7E6E1] shadow-[0_1px_2px_rgba(18,24,41,.04)]", className)}>
      {title || action ? (
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          {title ? <h2 className="text-[15px] font-bold text-[#121829]">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Box,
  CreditCard,
  LayoutDashboard,
  Layers,
  LogOut,
  MoreHorizontal,
  Package,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  UserCheck,
  Users,
} from "lucide-react";
import type { AdminUser } from "@/lib/adminAuth";
import { cn } from "@/lib/utils";

export function AdminShell({
  admin,
  newOrdersCount,
  children,
}: {
  admin: AdminUser;
  newOrdersCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = React.useState(false);

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ownerOnly: false },
    {
      href: "/admin/orders",
      label: "Orders",
      icon: ShoppingCart,
      badge: newOrdersCount > 0 ? newOrdersCount : undefined,
      ownerOnly: false,
    },
    { href: "/admin/templates", label: "Templates", icon: Layers, ownerOnly: false },
    { href: "/admin/features", label: "Features", icon: Box, ownerOnly: false },
    { href: "/admin/packages", label: "Packages", icon: Package, ownerOnly: false },
    { href: "/admin/coupons", label: "Coupons", icon: Tag, ownerOnly: false },
    { href: "/admin/payments", label: "Payments & SMS", icon: CreditCard, ownerOnly: true },
    { href: "/admin/clients", label: "Clients", icon: UserCheck, ownerOnly: false },
    { href: "/admin/reviews", label: "Reviews", icon: Star, ownerOnly: false },
    { href: "/admin/settings", label: "Settings", icon: Settings, ownerOnly: true },
    { href: "/admin/users", label: "Admin users", icon: Users, ownerOnly: true },
    { href: "/admin/activity", label: "Activity log", icon: Activity, ownerOnly: false },
  ].filter((item) => !item.ownerOnly || admin.role === "owner");

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : Boolean(pathname?.startsWith(href));

  const handleSignOut = async (everywhere = false) => {
    await fetch("/api/admin/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ everywhere }),
    });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0B101B] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B101B] text-white border-r border-white/10">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <Link href="/admin" className="inline-flex items-center gap-2.5 group">
            <img
              src="/brand/forma-logo-mark.png?v=2"
              alt="Forma"
              className="h-8 w-8 rounded-lg object-contain ring-1 ring-white/15"
              width={32}
              height={32}
            />
            <div className="leading-tight">
              <span className="font-display text-base font-extrabold tracking-tight text-white block">
                Forma Studio
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Admin Control
              </span>
            </div>
          </Link>
          <span className="rounded-full bg-[#FF7A33]/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#FF7A33]">
            {admin.role}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#E8590C] text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="rounded-full bg-[#FF7A33] text-[#121829] px-2 py-0.5 text-[11px] font-extrabold">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="text-xs text-white/70 truncate">
            <p className="font-bold text-white truncate">{admin.fullName}</p>
            <p className="truncate">{admin.email}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSignOut(false)}
              className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
            <button
              type="button"
              onClick={() => handleSignOut(true)}
              title="Sign out from all devices"
              className="min-h-[40px] rounded-xl bg-white/5 px-2.5 text-[11px] font-semibold text-white/75 hover:bg-white/15 cursor-pointer"
            >
              All
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 pb-20 lg:pb-10 flex flex-col min-w-0">
        {/* Desktop Top Studio Bar */}
        <div className="hidden lg:flex sticky top-0 z-20 h-14 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-6 items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Workspace
            </span>
            <span className="font-mono text-[11px] text-slate-400">{pathname}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/orders"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Client Orders & Prompts
            </Link>
            <Link
              href="/"
              target="_blank"
              className="rounded-lg bg-[#0B101B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B] transition"
            >
              Open Live Site ↗
            </Link>
          </div>
        </div>

        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#0B101B] text-white px-4 flex items-center justify-between border-b border-white/10">
          <Link href="/admin" className="inline-flex items-center gap-2">
            <img
              src="/brand/forma-logo-mark.png?v=2"
              alt="Forma"
              className="h-7 w-7 rounded-lg object-contain ring-1 ring-white/15"
              width={28}
              height={28}
            />
            <span className="font-display text-base font-extrabold tracking-tight text-white">
              Forma
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/75 capitalize">{admin.role}</span>
            <button
              type="button"
              onClick={() => handleSignOut(false)}
              className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#d6d3cb] bg-white px-2 py-1.5 flex items-center justify-around"
      >
        {[
          { href: "/admin", label: "Home", icon: LayoutDashboard },
          {
            href: "/admin/orders",
            label: "Orders",
            icon: ShoppingCart,
            badge: newOrdersCount > 0 ? newOrdersCount : undefined,
          },
          { href: "/admin/templates", label: "Templates", icon: Layers },
          ...(admin.role === "owner"
            ? [{ href: "/admin/settings", label: "Settings", icon: Settings }]
            : [{ href: "/admin/features", label: "Features", icon: Box }]),
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-semibold relative",
                active ? "text-[#E8590C]" : "text-[#5A6175]"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
              {"badge" in item && item.badge ? (
                <span className="absolute -top-0.5 right-0 rounded-full bg-[#E8590C] text-white px-1.5 text-[10px] font-bold">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-semibold text-[#5A6175] cursor-pointer"
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen ? (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#121829]/50 flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-2xl bg-white p-4 space-y-1 max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className="min-h-[44px] flex items-center justify-between rounded-xl px-3 text-sm font-semibold text-[#121829] hover:bg-[#F5F3F0]"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-[#E8590C] text-white px-2 py-0.5 text-xs font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

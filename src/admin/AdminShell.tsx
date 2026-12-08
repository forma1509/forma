"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Box,
  ChevronRight,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AdminUser } from "@/lib/adminAuth";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  ownerOnly?: boolean;
  badge?: number;
};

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
  const [drawer, setDrawer] = React.useState(false);
  const [q, setQ] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => setDrawer(false), [pathname]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const groups: Array<{ title: string; items: NavItem[] }> = [
    {
      title: "Overview",
      items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      title: "Sales",
      items: [
        { href: "/admin/orders", label: "Orders", icon: ShoppingCart, badge: newOrdersCount > 0 ? newOrdersCount : undefined },
        { href: "/admin/payments", label: "Payments & SMS", icon: CreditCard, ownerOnly: true },
        { href: "/admin/clients", label: "Clients", icon: UserCheck },
        { href: "/admin/coupons", label: "Coupons", icon: Tag },
      ],
    },
    {
      title: "Catalog",
      items: [
        { href: "/admin/templates", label: "Templates", icon: Layers },
        { href: "/admin/features", label: "Features", icon: Box },
        { href: "/admin/packages", label: "Packages", icon: Package },
        { href: "/admin/reviews", label: "Reviews", icon: Star },
      ],
    },
    {
      title: "System",
      items: [
        { href: "/admin/settings", label: "Settings", icon: Settings, ownerOnly: true },
        { href: "/admin/users", label: "Admin users", icon: Users, ownerOnly: true },
        { href: "/admin/activity", label: "Activity log", icon: Activity },
      ],
    },
  ]
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.ownerOnly || admin.role === "owner") }))
    .filter((g) => g.items.length > 0);

  const all = groups.flatMap((g) => g.items);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : Boolean(pathname?.startsWith(href)));
  const current = [...all].sort((a, b) => b.href.length - a.href.length).find((i) => isActive(i.href));
  const isDetail = Boolean(current && pathname && pathname !== current.href);

  const handleSignOut = async (everywhere = false) => {
    await fetch("/api/admin/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ everywhere }),
    });
    router.push("/admin/login");
    router.refresh();
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    router.push(v ? `/admin/orders?q=${encodeURIComponent(v)}` : "/admin/orders");
  };

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/[.07]">
        <Link href="/admin" className="inline-flex items-center gap-2.5">
          <img src="/brand/forma-logo-mark.png?v=2" alt="Forma" className="h-8 w-8 rounded-[9px] object-contain ring-1 ring-white/15" width={32} height={32} />
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight text-white">Forma</span>
            <span className="block text-[11px] font-medium text-white/40">Admin</span>
          </span>
        </Link>
        <span className="rounded-md bg-white/[.07] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white/60">{admin.role}</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Admin navigation">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/30">{g.title}</p>
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative h-10 flex items-center justify-between gap-3 rounded-lg px-3 text-[13.5px] font-semibold transition-colors",
                      active ? "bg-white/[.09] text-white" : "text-white/60 hover:bg-white/[.05] hover:text-white"
                    )}
                  >
                    {active ? <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#FF7A30]" /> : null}
                    <span className="flex items-center gap-3">
                      <Icon className={cn("h-[17px] w-[17px] shrink-0", active ? "text-[#FF7A30]" : "")} aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="min-w-[22px] h-[20px] px-1.5 rounded-full bg-[#FF7A30] text-white text-[11px] font-bold flex items-center justify-center">{item.badge}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/[.07]">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#FF7A30] to-[#E8590C] text-white font-bold flex items-center justify-center shrink-0">
            {admin.fullName.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-white truncate">{admin.fullName}</p>
            <p className="text-[11.5px] text-white/45 truncate">{admin.email}</p>
          </div>
          <button type="button" onClick={() => handleSignOut(false)} title="Sign out" className="h-8 w-8 rounded-lg text-white/50 hover:text-white hover:bg-white/[.07] flex items-center justify-center cursor-pointer">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <button type="button" onClick={() => handleSignOut(true)} className="mt-1 w-full text-left px-3 py-1.5 text-[11.5px] text-white/35 hover:text-white/70 cursor-pointer">
          Sign out from all devices
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#121829]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[248px] bg-[#0E1424] z-30">{Sidebar}</aside>

      {/* Mobile drawer */}
      {drawer ? (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="relative w-[272px] max-w-[85vw] bg-[#0E1424] h-full shadow-2xl">
            <button type="button" onClick={() => setDrawer(false)} className="absolute right-3 top-4 h-8 w-8 rounded-lg text-white/60 hover:bg-white/10 flex items-center justify-center cursor-pointer" aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
            {Sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[248px] flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-[#F5F5F2]/85 backdrop-blur-xl border-b border-[#E7E6E1]">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center gap-4">
            <button type="button" onClick={() => setDrawer(true)} className="lg:hidden h-10 w-10 rounded-xl border border-[#E7E6E1] bg-white flex items-center justify-center cursor-pointer" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex items-center gap-1.5 text-[14px]">
              {current ? (
                <>
                  <Link href={current.href} className={cn("font-bold truncate", isDetail ? "text-slate-500 hover:text-[#121829]" : "text-[#121829]")}>
                    {current.label}
                  </Link>
                  {isDetail ? (
                    <>
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="font-bold truncate font-mono text-[13px]">{pathname?.split("/").pop()?.slice(0, 12)}</span>
                    </>
                  ) : null}
                </>
              ) : null}
            </div>
            <form onSubmit={onSearch} className="hidden md:flex ml-auto relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search orders, customers, phone…"
                className="w-full h-10 rounded-xl border border-[#E7E6E1] bg-white pl-10 pr-14 text-[13.5px] outline-none focus:border-[#FF7A30] focus:ring-4 focus:ring-[#FF7A30]/15 transition"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-[#E7E6E1] bg-[#F5F5F2] px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-500">Ctrl K</kbd>
            </form>
            <div className="ml-auto md:ml-0 flex items-center gap-2">
              {newOrdersCount > 0 ? (
                <Link href="/admin/orders" className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl bg-[#FFF1E8] px-3.5 text-[13px] font-bold text-[#C2410C] hover:bg-[#FFE4D3]">
                  <span className="h-2 w-2 rounded-full bg-[#FF7A30] animate-pulse" /> {newOrdersCount} new
                </Link>
              ) : null}
              <Link href="/" target="_blank" className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#121829] px-3.5 text-[13px] font-semibold text-white hover:bg-black">
                <span className="hidden sm:inline">View site</span> <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

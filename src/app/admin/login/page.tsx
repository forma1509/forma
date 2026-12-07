import type { Metadata } from "next";
import Link from "next/link";
import { Card, Badge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-[#F5F3F0] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <img
            src="/brand/svg/forma-logo-primary.svg"
            alt="Forma"
            className="h-7 w-auto"
            width={103}
            height={28}
          />
          <Badge variant="navy">Admin</Badge>
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-[#121829]">Forma Admin Portal</h1>
          <p className="text-sm text-[#5A6175]">
            Full admin login, order management, and build prompt tools will be built in the Admin phase.
          </p>
        </div>
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#d6d3cb] px-4 text-sm font-semibold text-[#121829] hover:bg-[#F5F3F0]"
        >
          ← Back to Forma
        </Link>
      </Card>
    </main>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Select, Toast, Toggle } from "@/components/ui";

export interface AdminCouponRow {
  id: string;
  code: string;
  description: string;
  discount_type: "fixed" | "percent";
  discount_value: number;
  applies_to: "all" | "domain" | "package";
  min_order_amount: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
}

export function CouponsAdminView({ coupons }: { coupons: AdminCouponRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminCouponRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (c?: AdminCouponRow) => {
    setEditing(
      c ?? {
        id: "",
        code: "",
        description: "",
        discount_type: "fixed",
        discount_value: 500,
        applies_to: "domain",
        min_order_amount: 0,
        max_uses: null,
        used_count: 0,
        expires_at: null,
        is_active: true,
      }
    );
  };

  const saveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          id: editing.id || undefined,
          max_uses: editing.max_uses || null,
          expires_at: editing.expires_at || null,
        }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Coupon saved" });
        router.refresh();
      } else {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setToast({ open: true, message: d.error ?? "Failed to save coupon" });
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setToast({ open: true, message: "Coupon deleted" });
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Domain &amp; Order Coupons</h1>
          <p className="text-sm text-[#5A6175]">
            Create discount codes for domain registration or total store packages.
          </p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add coupon</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <Card key={c.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-base font-black text-[#121829]">{c.code}</span>
              <Badge variant={c.is_active ? "success" : "muted"}>
                {c.is_active ? "Active" : "Disabled"}
              </Badge>
            </div>
            <p className="text-xs text-[#5A6175]">{c.description || "Discount code"}</p>
            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
              <Badge variant="orange">
                {c.discount_type === "percent" ? `${c.discount_value}% OFF` : `৳${c.discount_value} OFF`}
              </Badge>
              <Badge variant="navy">Applies: {c.applies_to}</Badge>
            </div>
            <p className="font-mono text-[11px] text-[#5A6175]">
              Used: {c.used_count}
              {c.max_uses ? ` / ${c.max_uses}` : " (unlimited)"}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={() => openEditor(c)}>
                Edit
              </Button>
              <button
                type="button"
                onClick={() => deleteCoupon(c.id)}
                className="p-2 text-red-600 hover:text-red-800 cursor-pointer"
                aria-label="Delete coupon"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Coupon Details">
        {editing ? (
          <form onSubmit={saveCoupon} className="space-y-3">
            <Input
              label="Coupon Code"
              placeholder="DOMAIN500"
              value={editing.code}
              onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
              required
            />
            <Input
              label="Description"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Discount Type"
                value={editing.discount_type}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    discount_type: e.target.value as "fixed" | "percent",
                  })
                }
                options={[
                  { value: "fixed", label: "Fixed Amount (৳)" },
                  { value: "percent", label: "Percentage (%)" },
                ]}
              />
              <Input
                label="Discount Value"
                type="number"
                min={0}
                value={editing.discount_value}
                onChange={(e) =>
                  setEditing({ ...editing, discount_value: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Applies To"
                value={editing.applies_to}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    applies_to: e.target.value as "all" | "domain" | "package",
                  })
                }
                options={[
                  { value: "all", label: "Entire Order" },
                  { value: "domain", label: "Domain Fee Only" },
                  { value: "package", label: "Package Price Only" },
                ]}
              />
              <Input
                label="Min Order (৳)"
                type="number"
                min={0}
                value={editing.min_order_amount}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    min_order_amount: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <Input
              label="Max Uses (optional)"
              type="number"
              min={1}
              value={editing.max_uses ?? ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  max_uses: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
            <Toggle
              label="Active"
              checked={editing.is_active}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save coupon"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast
        open={toast.open}
        message={toast.message}
        onClose={() => setToast({ open: false, message: "" })}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Select, Toast, Toggle } from "@/components/ui";
import type { PublicPaymentMethod } from "@/lib/catalog";

type AdminPaymentRow = PublicPaymentMethod & { is_active: boolean };

export function PaymentsAdminView({ methods }: { methods: AdminPaymentRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminPaymentRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (m?: AdminPaymentRow) => {
    setEditing(
      m ?? {
        id: "",
        slug: "",
        name: "",
        logo_url: null,
        account_number: "",
        account_type: "Personal",
        instructions_bn: "",
        instructions_en: "",
        require_trxid: true,
        require_screenshot: false,
        is_active: true,
        sort_order: methods.length + 1,
      }
    );
  };

  const uploadLogo = async (file: File) => {
    if (!editing) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "payments");
    const res = await fetch("/api/admin/assets", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) {
      setEditing({ ...editing, logo_url: data.url });
      setToast({ open: true, message: "Logo uploaded" });
    }
  };

  const saveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id || undefined }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Payment method saved" });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#121829]">Payment Methods</h1>
          <p className="text-sm text-[#5A6175]">bKash, Nagad, Rocket, and bank accounts shown on checkout and footer.</p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add method</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {methods.map((m) => (
          <Card key={m.id} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {m.logo_url ? <img src={m.logo_url} alt={m.name} className="h-6 w-auto" /> : null}
                <h2 className="text-base font-extrabold text-[#121829]">{m.name}</h2>
              </div>
              <Badge variant={m.is_active ? "success" : "muted"}>
                {m.is_active ? "Active" : "Disabled"}
              </Badge>
            </div>
            <p className="text-sm font-bold text-[#121829]">
              {m.account_number} ({m.account_type})
            </p>
            <Button variant="outline" size="sm" onClick={() => openEditor(m)}>
              Edit
            </Button>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Payment Method">
        {editing ? (
          <form onSubmit={saveMethod} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Slug"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                required
              />
              <Input
                label="Display Name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Account Number"
                value={editing.account_number}
                onChange={(e) => setEditing({ ...editing, account_number: e.target.value })}
                required
              />
              <Select
                label="Account Type"
                value={editing.account_type}
                onChange={(e) => setEditing({ ...editing, account_type: e.target.value })}
                options={[
                  { value: "Personal", label: "Personal" },
                  { value: "Agent", label: "Agent" },
                  { value: "Merchant", label: "Merchant" },
                  { value: "Bank", label: "Bank" },
                ]}
              />
            </div>
            <label className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-dashed border-[#d6d3cb] px-3 text-xs font-bold cursor-pointer">
              <Upload className="h-4 w-4 text-[#E8590C]" aria-hidden="true" />
              <span>{editing.logo_url ? "Replace logo" : "Upload payment logo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])}
              />
            </label>
            <Input
              label="Instructions (Bangla)"
              value={editing.instructions_bn}
              onChange={(e) => setEditing({ ...editing, instructions_bn: e.target.value })}
            />
            <Input
              label="Instructions (English)"
              value={editing.instructions_en}
              onChange={(e) => setEditing({ ...editing, instructions_en: e.target.value })}
            />
            <Toggle
              label="Require TrxID"
              checked={editing.require_trxid}
              onChange={(v) => setEditing({ ...editing, require_trxid: v })}
            />
            <Toggle
              label="Require Screenshot"
              checked={editing.require_screenshot}
              onChange={(v) => setEditing({ ...editing, require_screenshot: v })}
            />
            <Toggle
              label="Active"
              checked={editing.is_active}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save payment method"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}

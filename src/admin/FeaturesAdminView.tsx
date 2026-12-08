"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Select, Toast, Toggle } from "@/components/ui";

export interface AdminFeatureRow {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  group_key: string;
  icon: string;
  addon_price: number;
  prompt_snippet: string;
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
}

export function FeaturesAdminView({ features }: { features: AdminFeatureRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminFeatureRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (row?: AdminFeatureRow) => {
    setEditing(
      row ?? {
        id: "",
        slug: "",
        name_bn: "",
        name_en: "",
        description_bn: "",
        description_en: "",
        group_key: "selling",
        icon: "check",
        addon_price: 500,
        prompt_snippet: "",
        is_popular: false,
        is_active: true,
        sort_order: features.length + 1,
      }
    );
  };

  const saveFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id || undefined }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Feature saved" });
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
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Features & Add-ons</h1>
          <p className="text-sm text-[#5A6175]">Edit feature prices, Bangla/English copy, and prompt snippets.</p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add feature</span>
        </Button>
      </div>

      <div className="grid gap-3">
        {features.map((f) => (
          <Card key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[#121829]">{f.name_en}</span>
                <Badge variant="default">{f.group_key}</Badge>
                {f.is_popular ? <Badge variant="orange">Popular</Badge> : null}
                {!f.is_active ? <Badge variant="muted">Hidden</Badge> : null}
              </div>
              <p className="text-xs text-[#5A6175]">
                {f.name_bn} · ৳{f.addon_price}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => openEditor(f)}>
              Edit
            </Button>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? "Edit Feature" : "New Feature"}>
        {editing ? (
          <form onSubmit={saveFeature} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Slug"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                required
              />
              <Select
                label="Group"
                value={editing.group_key}
                onChange={(e) => setEditing({ ...editing, group_key: e.target.value })}
                options={[
                  { value: "selling", label: "Selling" },
                  { value: "payment", label: "Payment" },
                  { value: "delivery", label: "Delivery" },
                  { value: "orders", label: "Orders" },
                  { value: "contact", label: "Contact" },
                  { value: "marketing", label: "Marketing" },
                  { value: "extras", label: "Extras" },
                ]}
              />
            </div>
            <Input
              label="Name (Bangla)"
              value={editing.name_bn}
              onChange={(e) => setEditing({ ...editing, name_bn: e.target.value })}
              required
            />
            <Input
              label="Name (English)"
              value={editing.name_en}
              onChange={(e) => setEditing({ ...editing, name_en: e.target.value })}
              required
            />
            <Input
              label="Description (Bangla)"
              value={editing.description_bn}
              onChange={(e) => setEditing({ ...editing, description_bn: e.target.value })}
            />
            <Input
              label="Description (English)"
              value={editing.description_en}
              onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Add-on Price (৳)"
                type="number"
                value={editing.addon_price}
                onChange={(e) => setEditing({ ...editing, addon_price: Number(e.target.value) || 0 })}
              />
              <Input
                label="Sort Order"
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">AI Prompt Snippet (Admin-only)</label>
              <textarea
                rows={3}
                value={editing.prompt_snippet}
                onChange={(e) => setEditing({ ...editing, prompt_snippet: e.target.value })}
                className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-xs"
              />
            </div>
            <Toggle
              label="Active"
              checked={editing.is_active}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
            />
            <Toggle
              label="Popular badge"
              checked={editing.is_popular}
              onChange={(v) => setEditing({ ...editing, is_popular: v })}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save feature"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}

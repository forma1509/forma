"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Toast, Toggle } from "@/components/ui";
import type { PublicPackage } from "@/lib/catalog";
import type { AdminFeatureRow } from "./FeaturesAdminView";

export function PackagesAdminView({
  packages,
  features,
}: {
  packages: Array<PublicPackage & { is_active: boolean }>;
  features: AdminFeatureRow[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<(PublicPackage & { is_active: boolean }) | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (pkg?: PublicPackage & { is_active: boolean }) => {
    setEditing(
      pkg ?? {
        id: "",
        slug: "",
        name_bn: "",
        name_en: "",
        description_bn: "",
        description_en: "",
        price: 2999,
        delivery_days: 5,
        is_highlighted: false,
        is_active: true,
        sort_order: packages.length + 1,
        featureIds: [],
      }
    );
  };

  const toggleFeature = (fid: string) => {
    if (!editing) return;
    const exists = editing.featureIds.includes(fid);
    setEditing({
      ...editing,
      featureIds: exists
        ? editing.featureIds.filter((x) => x !== fid)
        : [...editing.featureIds, fid],
    });
  };

  const savePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id || undefined }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Package saved" });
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
          <h1 className="text-2xl font-extrabold text-[#121829]">Packages</h1>
          <p className="text-sm text-[#5A6175]">Configure package prices, delivery days, and included features.</p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add package</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {packages.map((p) => (
          <Card key={p.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#121829]">{p.name_en}</h2>
              {p.is_highlighted ? <Badge variant="orange">Highlighted</Badge> : null}
            </div>
            <p className="text-xs text-[#5A6175]">{p.name_bn}</p>
            <p className="text-xl font-extrabold text-[#121829]">৳{p.price}</p>
            <p className="text-xs text-[#5A6175]">
              {p.delivery_days} days · {p.featureIds.length} included features
            </p>
            <Button variant="outline" size="sm" onClick={() => openEditor(p)}>
              Edit package
            </Button>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Package Details">
        {editing ? (
          <form onSubmit={savePkg} className="space-y-3">
            <Input
              label="Slug"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              required
            />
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
            <div className="grid grid-cols-3 gap-2">
              <Input
                label="Price (৳)"
                type="number"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })}
              />
              <Input
                label="Delivery Days"
                type="number"
                value={editing.delivery_days}
                onChange={(e) => setEditing({ ...editing, delivery_days: Number(e.target.value) || 1 })}
              />
              <Input
                label="Sort"
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) || 0 })}
              />
            </div>
            <Toggle
              label="Highlighted (Popular)"
              checked={editing.is_highlighted}
              onChange={(v) => setEditing({ ...editing, is_highlighted: v })}
            />
            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-bold text-[#5A6175]">Included Features</p>
              <div className="max-h-48 overflow-y-auto space-y-1 border border-[#e5e2db] rounded-xl p-2">
                {features.map((f) => (
                  <label key={f.id} className="flex items-center gap-2 text-xs py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featureIds.includes(f.id)}
                      onChange={() => toggleFeature(f.id)}
                      className="accent-[#E8590C]"
                    />
                    <span>{f.name_en}</span>
                  </label>
                ))}
              </div>
            </div>
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save package"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}

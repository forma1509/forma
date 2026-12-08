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
        price: 3999,
        delivery_days: 4,
        includes_domain: false,
        domain_addon_price: 1000,
        after_service_months: 0,
        included_feature_limit: 20,
        custom_feature_limit: 0,
        extra_feature_price: 300,
        custom_feature_price: 500,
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
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Packages &amp; Feature Quotas</h1>
          <p className="text-sm text-[#5A6175]">
            Configure package prices, domain inclusion, after-sales service months, feature quotas, and overage fees.
          </p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add package</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {packages.map((p) => (
          <Card key={p.id} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#121829]">{p.name_en}</h2>
              {p.is_highlighted ? <Badge variant="orange">Highlighted</Badge> : null}
            </div>
            <p className="text-xs text-[#5A6175]">{p.name_bn}</p>
            <p className="text-xl font-extrabold font-mono text-[#121829]">৳{p.price}</p>
            <div className="text-xs text-[#5A6175] space-y-0.5">
              <p>
                {p.includes_domain ? "Domain Included" : `Domain +৳${p.domain_addon_price}`} ·{" "}
                {p.after_service_months}m Service
              </p>
              <p>
                Quota: {p.included_feature_limit} catalog + {p.custom_feature_limit} custom
              </p>
              <p>
                Overage: +৳{p.extra_feature_price} catalog / +৳{p.custom_feature_price} custom
              </p>
            </div>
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
            <div className="grid grid-cols-2 gap-3">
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
            </div>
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
                label="Service (Months)"
                type="number"
                value={editing.after_service_months}
                onChange={(e) =>
                  setEditing({ ...editing, after_service_months: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Catalog Feature Quota"
                type="number"
                value={editing.included_feature_limit}
                onChange={(e) =>
                  setEditing({ ...editing, included_feature_limit: Number(e.target.value) || 0 })
                }
              />
              <Input
                label="Custom Feature Quota"
                type="number"
                value={editing.custom_feature_limit}
                onChange={(e) =>
                  setEditing({ ...editing, custom_feature_limit: Number(e.target.value) || 0 })
                }
              />
              <Input
                label="Extra Feature Charge (৳)"
                type="number"
                value={editing.extra_feature_price}
                onChange={(e) =>
                  setEditing({ ...editing, extra_feature_price: Number(e.target.value) || 0 })
                }
              />
              <Input
                label="Extra Custom Charge (৳)"
                type="number"
                value={editing.custom_feature_price}
                onChange={(e) =>
                  setEditing({ ...editing, custom_feature_price: Number(e.target.value) || 0 })
                }
              />
            </div>
            <Input
              label="Domain Add-on Price if excluded (৳)"
              type="number"
              value={editing.domain_addon_price}
              onChange={(e) =>
                setEditing({ ...editing, domain_addon_price: Number(e.target.value) || 0 })
              }
            />
            <Toggle
              label="Domain Included Free"
              checked={editing.includes_domain}
              onChange={(v) => setEditing({ ...editing, includes_domain: v })}
            />
            <Toggle
              label="Highlighted (Popular)"
              checked={editing.is_highlighted}
              onChange={(v) => setEditing({ ...editing, is_highlighted: v })}
            />
            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-bold text-[#5A6175]">Default Pre-Selected Features</p>
              <div className="max-h-36 overflow-y-auto space-y-1 border border-[#e5e2db] rounded-xl p-2">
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

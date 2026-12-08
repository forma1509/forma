"use client";

import { TemplatePreview } from "@/templates/TemplatePreview";
import type { PublicTemplate } from "@/lib/catalog";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Copy, Plus } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Select, Toast, Toggle } from "@/components/ui";

export interface AdminTemplateRow {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  shop_type: string;
  style_tags: string[];
  thumbnail: string;
  default_config: Record<string, unknown>;
  base_price: number;
  prompt_snippet: string;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  sort_order: number;
}

export function TemplatesAdminView({ templates }: { templates: AdminTemplateRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminTemplateRow | null>(null);
  const [configJson, setConfigJson] = React.useState("{}");
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (row?: AdminTemplateRow) => {
    const blank: AdminTemplateRow = row ?? {
      id: "",
      slug: "",
      name_bn: "",
      name_en: "",
      description_bn: "",
      description_en: "",
      shop_type: "fashion",
      style_tags: [],
      thumbnail: "",
      default_config: { primaryColor: "#121829", accentColor: "#E8590C", heroTitle: "", heroSubtitle: "" },
      base_price: 2999,
      prompt_snippet: "",
      is_active: true,
      is_featured: false,
      is_new: true,
      sort_order: templates.length + 1,
    };
    setEditing(blank);
    setConfigJson(JSON.stringify(blank.default_config, null, 2));
  };

  const duplicateTemplate = async (row: AdminTemplateRow) => {
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...row,
        id: undefined,
        slug: `${row.slug}-copy-${Date.now().toString().slice(-4)}`,
        name_en: `${row.name_en} (Copy)`,
        name_bn: `${row.name_bn} (কপি)`,
        is_active: false,
      }),
    });
    if (res.ok) {
      setToast({ open: true, message: "Template duplicated" });
      router.refresh();
    }
  };

  const saveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    let parsedConfig: Record<string, unknown> = {};
    try {
      parsedConfig = JSON.parse(configJson) as Record<string, unknown>;
    } catch {
      setToast({ open: true, message: "Invalid default_config JSON" });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          id: editing.id || undefined,
          default_config: parsedConfig,
        }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Template saved" });
        router.refresh();
      } else {
        const d = (await res.json()) as { error?: string };
        setToast({ open: true, message: d.error ?? "Save failed" });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Templates</h1>
          <p className="text-sm text-[#5A6175]">Manage templates, pricing, config JSON, and prompt snippets.</p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add template</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((tpl) => (
          <Card key={tpl.id} className="space-y-3 sf-hover !p-3">
            <div className="rounded-[14px] overflow-hidden ring-1 ring-black/5 bg-[#F3F2EE]">
              <TemplatePreview template={tpl as unknown as PublicTemplate} locale="en" mode="thumbnail" thumbAspect={16 / 8} />
            </div>
            <div className="flex items-start justify-between gap-2 px-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-extrabold text-[#121829]">{tpl.name_en}</h2>
                  {tpl.is_featured ? <Badge variant="orange">Popular</Badge> : null}
                  {tpl.is_new ? <Badge variant="navy">New</Badge> : null}
                  {!tpl.is_active ? <Badge variant="muted">Hidden</Badge> : null}
                </div>
                <p className="text-xs text-[#5A6175]">
                  {tpl.name_bn} · <code>{tpl.slug}</code> · ৳{tpl.base_price}
                </p>
              </div>
              <span className="text-xs font-bold text-[#5A6175]">#{tpl.sort_order}</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 px-2 pb-1 border-t border-[#F1F0EC]">
              <Button variant="outline" size="sm" onClick={() => openEditor(tpl)}>
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => duplicateTemplate(tpl)}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Duplicate</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? "Edit Template" : "New Template"}>
        {editing ? (
          <form onSubmit={saveTemplate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Slug"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                required
              />
              <Select
                label="Shop Type"
                value={editing.shop_type}
                onChange={(e) => setEditing({ ...editing, shop_type: e.target.value })}
                options={[
                  { value: "fashion", label: "Fashion" },
                  { value: "cosmetics", label: "Cosmetics" },
                  { value: "food", label: "Food & Bakery" },
                  { value: "gadgets", label: "Gadgets" },
                  { value: "jewellery", label: "Jewellery" },
                  { value: "kids", label: "Kids" },
                  { value: "grocery", label: "Grocery" },
                  { value: "gifts", label: "Gifts" },
                  { value: "footwear", label: "Footwear & Bags" },
                  { value: "homedecor", label: "Home Decor" },
                  { value: "watches", label: "Watches & Eyewear" },
                  { value: "books", label: "Books & Stationery" },
                  { value: "pharmacy", label: "Pharmacy & Wellness" },
                  { value: "custom", label: "Custom / Other" },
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
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Base Price (৳)"
                type="number"
                value={editing.base_price}
                onChange={(e) => setEditing({ ...editing, base_price: Number(e.target.value) || 0 })}
              />
              <Input
                label="Sort Order"
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) || 0 })}
              />
            </div>
            <Input
              label="Style Tags (comma separated)"
              value={editing.style_tags.join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  style_tags: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
            <div>
              <label className="block text-sm font-semibold mb-1">AI Prompt Snippet (Admin-only)</label>
              <textarea
                rows={3}
                value={editing.prompt_snippet}
                onChange={(e) => setEditing({ ...editing, prompt_snippet: e.target.value })}
                className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Default Config JSON</label>
              <textarea
                rows={5}
                value={configJson}
                onChange={(e) => setConfigJson(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3cb] p-2.5 font-mono text-xs"
              />
            </div>
            <Toggle
              label="Active (visible publicly)"
              checked={editing.is_active}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
            />
            <Toggle
              label="Featured / Popular badge"
              checked={editing.is_featured}
              onChange={(v) => setEditing({ ...editing, is_featured: v })}
            />
            <Toggle
              label="New badge"
              checked={editing.is_new}
              onChange={(v) => setEditing({ ...editing, is_new: v })}
            />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save template"}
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

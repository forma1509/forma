"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Toast, Toggle } from "@/components/ui";

export interface AdminReviewRow {
  id: string;
  name: string;
  business: string;
  photo_url: string | null;
  site_url: string | null;
  rating: number;
  body_bn: string;
  body_en: string;
  is_published: boolean;
  sort_order: number;
}

export function ReviewsAdminView({ reviews }: { reviews: AdminReviewRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AdminReviewRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const openEditor = (row?: AdminReviewRow) => {
    setEditing(
      row ?? {
        id: "",
        name: "",
        business: "",
        photo_url: null,
        site_url: null,
        rating: 5,
        body_bn: "",
        body_en: "",
        is_published: false,
        sort_order: reviews.length + 1,
      }
    );
  };

  const saveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id || undefined }),
      });
      if (res.ok) {
        setEditing(null);
        setToast({ open: true, message: "Review saved" });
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
          <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Customer Reviews</h1>
          <p className="text-sm text-[#5A6175]">
            The testimonials section stays hidden on the public home page until at least one review is published.
          </p>
        </div>
        <Button variant="primary" onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add review</span>
        </Button>
      </div>

      {reviews.length === 0 ? (
        <Card>
          <p className="text-sm text-[#5A6175]">No customer reviews added yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <Card key={r.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-[#121829]">
                  {r.name} — {r.business}
                </p>
                <Badge variant={r.is_published ? "success" : "muted"}>
                  {r.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="text-xs text-[#5A6175]">{r.body_en}</p>
              <Button variant="outline" size="sm" onClick={() => openEditor(r)}>
                Edit
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Customer Review">
        {editing ? (
          <form onSubmit={saveReview} className="space-y-3">
            <Input label="Customer Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
            <Input label="Business Name" value={editing.business} onChange={(e) => setEditing({ ...editing, business: e.target.value })} />
            <Input label="Live Site URL (optional)" value={editing.site_url ?? ""} onChange={(e) => setEditing({ ...editing, site_url: e.target.value })} />
            <Input label="Rating (1-5)" type="number" min={1} max={5} value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) || 5 })} />
            <textarea
              rows={3}
              placeholder="Review (Bangla)"
              value={editing.body_bn}
              onChange={(e) => setEditing({ ...editing, body_bn: e.target.value })}
              className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-sm"
              required
            />
            <textarea
              rows={3}
              placeholder="Review (English)"
              value={editing.body_en}
              onChange={(e) => setEditing({ ...editing, body_en: e.target.value })}
              className="w-full rounded-xl border border-[#d6d3cb] p-2.5 text-sm"
              required
            />
            <Toggle label="Published on public website" checked={editing.is_published} onChange={(v) => setEditing({ ...editing, is_published: v })} />
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              {saving ? "Saving..." : "Save review"}
            </Button>
          </form>
        ) : null}
      </Modal>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}

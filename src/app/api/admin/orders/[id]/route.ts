import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, logAdminActivity } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const orderPatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_status"),
    status: z.enum([
      "new",
      "payment_pending",
      "advance_verified",
      "in_progress",
      "review",
      "delivered",
      "cancelled",
    ]),
    note: z.string().trim().max(500).optional(),
  }),
  z.object({
    action: z.literal("verify_payment"),
    paymentId: z.string().uuid(),
    decision: z.enum(["verified", "rejected"]),
    rejectReason: z.string().trim().max(500).optional(),
  }),
  z.object({
    action: z.literal("add_note"),
    body: z.string().trim().min(1).max(2000),
  }),
  z.object({
    action: z.literal("update_delivery"),
    liveSiteUrl: z.string().trim().max(300).optional().default(""),
    customerAdminUrl: z.string().trim().max(300).optional().default(""),
    deliveredAt: z.string().trim().optional().default(""),
    handoverNotes: z.string().trim().max(2000).optional().default(""),
  }),
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = orderPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const payload = parsed.data;

  if (payload.action === "update_status") {
    const { data: current } = await supabase
      .from("orders")
      .select("status")
      .eq("id", id)
      .single();

    const { error } = await supabase
      .from("orders")
      .update({ status: payload.status })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (payload.note) {
      await supabase.from("order_status_history").insert({
        order_id: id,
        from_status: current?.status ?? null,
        to_status: payload.status,
        note: payload.note,
        changed_by: auth.admin.userId,
      });
    }

    await logAdminActivity({
      actorId: auth.admin.userId,
      action: "order_status_updated",
      entity: "orders",
      entityId: id,
      details: { from: current?.status, to: payload.status, note: payload.note },
    });

    return NextResponse.json({ ok: true });
  }

  if (payload.action === "verify_payment") {
    const now = new Date().toISOString();
    const { error: payErr } = await supabase
      .from("order_payments")
      .update({
        verified_by: auth.admin.userId,
        verified_at: now,
        reject_reason: payload.decision === "rejected" ? payload.rejectReason ?? "Invalid proof" : null,
      })
      .eq("id", payload.paymentId)
      .eq("order_id", id);

    if (payErr) return NextResponse.json({ error: payErr.message }, { status: 500 });

    const orderUpdate =
      payload.decision === "verified"
        ? { payment_status: "verified", status: "advance_verified" }
        : { payment_status: "rejected" };

    await supabase.from("orders").update(orderUpdate).eq("id", id);

    await logAdminActivity({
      actorId: auth.admin.userId,
      action: `payment_${payload.decision}`,
      entity: "order_payments",
      entityId: payload.paymentId,
      details: { orderId: id, reason: payload.rejectReason },
    });

    return NextResponse.json({ ok: true });
  }

  if (payload.action === "add_note") {
    const { error } = await supabase.from("order_notes").insert({
      order_id: id,
      body: payload.body,
      author_id: auth.admin.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity({
      actorId: auth.admin.userId,
      action: "order_note_added",
      entity: "orders",
      entityId: id,
    });

    return NextResponse.json({ ok: true });
  }

  if (payload.action === "update_delivery") {
    const { error } = await supabase
      .from("orders")
      .update({
        live_site_url: payload.liveSiteUrl || null,
        customer_admin_url: payload.customerAdminUrl || null,
        delivered_at: payload.deliveredAt ? new Date(payload.deliveredAt).toISOString() : null,
        handover_notes: payload.handoverNotes || null,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity({
      actorId: auth.admin.userId,
      action: "order_delivery_updated",
      entity: "orders",
      entityId: id,
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

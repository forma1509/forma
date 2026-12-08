import { notFound } from "next/navigation";
import { OrderDetailView, type OrderDetailData } from "@/admin/OrderDetailView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PublicTemplate } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createSupabaseAdminClient();

  let order: any = null;
  let orderFeatures: any[] = [];
  let payments: any[] = [];
  let uploads: any[] = [];
  let prompts: any[] = [];
  let history: any[] = [];
  let notes: any[] = [];
  let profiles: any[] = [];

  try {
    const [
      orderRes,
      featRes,
      payRes,
      upRes,
      prRes,
      histRes,
      noteRes,
      profRes,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("*, templates(*), packages(name_en)")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("order_features")
        .select("id, price_at_order, features(name_en)")
        .eq("order_id", id),
      supabase
        .from("order_payments")
        .select("*, payment_methods(name)")
        .eq("order_id", id)
        .order("created_at", { ascending: false }),
      supabase.from("order_uploads").select("*").eq("order_id", id),
      supabase
        .from("order_prompts")
        .select("*")
        .eq("order_id", id)
        .order("version", { ascending: false }),
      supabase
        .from("order_status_history")
        .select("*")
        .eq("order_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("order_notes")
        .select("*")
        .eq("order_id", id)
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("user_id, full_name"),
    ]);
    order = orderRes.data;
    orderFeatures = featRes.data ?? [];
    payments = payRes.data ?? [];
    uploads = upRes.data ?? [];
    prompts = prRes.data ?? [];
    history = histRes.data ?? [];
    notes = noteRes.data ?? [];
    profiles = profRes.data ?? [];
  } catch (err) {
    console.error("Admin order detail load error:", err);
  }

  if (!order) notFound();

  const nameByUserId = new Map(
    (profiles ?? []).map((p: { user_id: string; full_name: string }) => [p.user_id, p.full_name])
  );

  // Create short-lived signed URLs for private uploads & payment screenshots
  const uploadsWithUrls = await Promise.all(
    (uploads ?? []).map(async (u) => {
      const { data: signed } = await supabase.storage
        .from("order-uploads")
        .createSignedUrl(u.storage_path, 3600);
      return {
        id: u.id,
        kind: u.kind,
        file_name: u.file_name,
        signed_url: signed?.signedUrl ?? null,
      };
    })
  );

  const paymentsWithUrls = await Promise.all(
    (payments ?? []).map(async (p) => {
      let screenshotUrl: string | null = null;
      if (p.screenshot_path) {
        const { data: signed } = await supabase.storage
          .from("payment-proofs")
          .createSignedUrl(p.screenshot_path, 3600);
        screenshotUrl = signed?.signedUrl ?? null;
      }
      const methodObj = Array.isArray(p.payment_methods)
        ? p.payment_methods[0]
        : p.payment_methods;
      return {
        id: p.id,
        method_name: methodObj?.name ?? "Payment",
        sender_number: p.sender_number,
        trxid: p.trxid,
        amount: p.amount,
        screenshot_url: screenshotUrl,
        verified_at: p.verified_at,
        reject_reason: p.reject_reason,
      };
    })
  );

  const templateObj = (Array.isArray(order.templates) ? order.templates[0] : order.templates) as PublicTemplate | null;
  const pkgObj = Array.isArray(order.packages) ? order.packages[0] : order.packages;

  const detailData: OrderDetailData = {
    order,
    template: templateObj,
    packageName: pkgObj?.name_en ?? "Package",
    features: (orderFeatures ?? []).map((of) => {
      const f = Array.isArray(of.features) ? of.features[0] : of.features;
      return {
        id: of.id,
        name_en: f?.name_en ?? "Feature",
        price_at_order: of.price_at_order,
      };
    }),
    payments: paymentsWithUrls,
    uploads: uploadsWithUrls,
    prompts: (prompts ?? []).map((pr) => ({
      id: pr.id,
      version: pr.version,
      content: pr.content,
      source: pr.source,
      created_at: pr.created_at,
      author_name: (pr.created_by && nameByUserId.get(pr.created_by)) || "System",
    })),
    history: history ?? [],
    notes: (notes ?? []).map((n) => ({
      id: n.id,
      body: n.body,
      created_at: n.created_at,
      author_name: (n.author_id && nameByUserId.get(n.author_id)) || "Admin",
    })),
  };

  return <OrderDetailView data={detailData} />;
}

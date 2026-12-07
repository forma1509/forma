import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildZipArchive } from "@/lib/zip";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const supabase = createSupabaseAdminClient();
  const [{ data: order }, { data: uploads }] = await Promise.all([
    supabase.from("orders").select("order_code").eq("id", id).single(),
    supabase.from("order_uploads").select("kind, file_name, storage_path").eq("order_id", id),
  ]);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const files: Array<{ name: string; data: Uint8Array }> = [];
  for (const item of uploads ?? []) {
    try {
      const { data: blob } = await supabase.storage
        .from("order-uploads")
        .download(item.storage_path);
      if (blob) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const ext = item.storage_path.split(".").pop() ?? "bin";
        const safeName = `${item.kind}_${item.file_name.replace(/[^a-zA-Z0-9._-]/g, "_")}.${ext}`;
        files.push({ name: safeName, data: bytes });
      }
    } catch {
      // Skip unavailable file
    }
  }

  if (files.length === 0) {
    files.push({
      name: "README.txt",
      data: new TextEncoder().encode(`No uploaded files found for ${order.order_code}.\n`),
    });
  }

  const zipBytes = buildZipArchive(files);
  return new NextResponse(Buffer.from(zipBytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${order.order_code}-uploads.zip"`,
    },
  });
}

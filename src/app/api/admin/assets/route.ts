import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function detectPublicAssetMime(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | "image/svg+xml" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57) {
    return "image/webp";
  }
  const text = new TextDecoder().decode(bytes.slice(0, 4096)).trim().toLowerCase();
  if (text.includes("<svg") && !text.includes("<script") && !/on[a-z]+\s*=/.test(text)) {
    return "image/svg+xml";
  }
  return null;
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const folder = String(formData?.get("folder") ?? "brand").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Invalid image (max 5 MB)" }, { status: 400 });
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const mime = detectPublicAssetMime(buffer);
  if (!mime) return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });

  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : mime === "image/svg+xml" ? "svg" : "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage
    .from("public-assets")
    .upload(path, buffer, { contentType: mime, upsert: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: pub } = supabase.storage.from("public-assets").getPublicUrl(path);
  return NextResponse.json({ url: pub.publicUrl, path });
}

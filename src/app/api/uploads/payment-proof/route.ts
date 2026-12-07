import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function detectProofMime(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`proof:${ip}`, 20, 15);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many uploads" }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing screenshot file" }, { status: 400 });
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Screenshot must be under 5 MB" }, { status: 400 });
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const mime = detectProofMime(buffer);
  if (!mime) {
    return NextResponse.json({ error: "Only PNG, JPG, or WebP screenshots allowed" }, { status: 400 });
  }

  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  const storagePath = `proofs/${crypto.randomUUID()}.${ext}`;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ storagePath, localOnly: true });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.storage
      .from("payment-proofs")
      .upload(storagePath, buffer, { contentType: mime, upsert: false });

    if (error) {
      return NextResponse.json({ error: "Failed to upload payment proof" }, { status: 500 });
    }

    return NextResponse.json({ storagePath, localOnly: false });
  } catch {
    return NextResponse.json({ error: "Storage service unavailable" }, { status: 500 });
  }
}

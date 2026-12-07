import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);

function detectImageType(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | "image/svg+xml" | null {
  if (bytes.length < 12) return null;

  // PNG magic: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  // JPEG magic: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  // WebP magic: RIFF....WEBP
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

  // SVG check (allowed for logos only, reject scripts/event handlers)
  const text = new TextDecoder().decode(bytes.slice(0, 4096)).trim().toLowerCase();
  if (text.includes("<svg")) {
    if (text.includes("<script") || /on[a-z]+\s*=/.test(text)) {
      return null;
    }
    return "image/svg+xml";
  }

  return null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`upload:${ip}`, 30, 15);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many uploads. Try again shortly." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload" }, { status: 400 });
  }

  const file = formData.get("file");
  const kind = String(formData.get("kind") ?? "product");
  const draftToken = String(formData.get("draftToken") ?? "").replace(/[^a-zA-Z0-9_-]/g, "");

  if (!(file instanceof File) || !draftToken || draftToken.length < 8) {
    return NextResponse.json({ error: "Missing file or draft token" }, { status: 400 });
  }

  const maxBytes = kind === "logo" ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size === 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: kind === "logo" ? "Logo must be under 2 MB" : "Image must be under 5 MB" },
      { status: 400 }
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectImageType(buffer);
  if (!detectedMime) {
    return NextResponse.json({ error: "Unsupported or invalid image file" }, { status: 400 });
  }
  if (detectedMime === "image/svg+xml" && kind !== "logo") {
    return NextResponse.json({ error: "SVG is allowed for logos only" }, { status: 400 });
  }
  if (kind !== "logo" && !ALLOWED_IMAGE_MIMES.has(detectedMime)) {
    return NextResponse.json({ error: "Use PNG, JPG, or WebP images" }, { status: 400 });
  }

  const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/svg+xml": "svg",
  };
  const ext = extMap[detectedMime] ?? "bin";
  const randomName = `${crypto.randomUUID()}.${ext}`;
  const storagePath = `drafts/${draftToken}/${kind}/${randomName}`;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      storagePath,
      signedUrl: null,
      mimeType: detectedMime,
      sizeBytes: file.size,
      localOnly: true,
    });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error: uploadError } = await admin.storage
      .from("order-uploads")
      .upload(storagePath, buffer, {
        contentType: detectedMime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: "Storage upload failed" }, { status: 500 });
    }

    const { data: signed } = await admin.storage
      .from("order-uploads")
      .createSignedUrl(storagePath, 60 * 60 * 24);

    return NextResponse.json({
      storagePath,
      signedUrl: signed?.signedUrl ?? null,
      mimeType: detectedMime,
      sizeBytes: file.size,
      localOnly: false,
    });
  } catch {
    return NextResponse.json({ error: "Upload service unavailable" }, { status: 500 });
  }
}

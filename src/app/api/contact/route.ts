import { NextResponse } from "next/server";
import { contactInquirySchema } from "@/lib/schemas";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { sendTeamEmail } from "@/lib/email";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`contact:${ip}`, 10, 15);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = contactInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  await sendTeamEmail({
    subject: `[Forma Contact] ${parsed.data.name} (${parsed.data.phone})`,
    text: [
      `Name: ${parsed.data.name}`,
      `Phone: ${parsed.data.phone}`,
      `Business: ${parsed.data.businessName || "-"}`,
      "",
      parsed.data.message,
    ].join("\n"),
  });

  return NextResponse.json({ ok: true });
}

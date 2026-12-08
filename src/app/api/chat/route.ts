import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(1200),
});

const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(12),
  locale: z.enum(["en", "bn"]).optional().default("en"),
});

const SYSTEM_INSTRUCTION = `You are Forma Live Support, the friendly, concise specialist assistant for **Forma** (https://forma.fehbbcbbq.workers.dev) — a custom e-commerce website studio for Bangladeshi businesses (turning Facebook/Instagram inbox sellers into full 24/7 custom online stores with ZERO monthly SaaS fees).

Key facts you MUST know accurately:
1. **Packages (One-time build price, zero monthly SaaS fee)**:
   - **Basic**: ৳3,999 (without domain) or ৳4,999 (with domain included). Includes 20 core e-commerce features, mobile-first storefront, cart & checkout, bKash/Nagad/COD, admin dashboard, and 3–5 days launch.
   - **Pro (Most Popular)**: ৳6,000. Includes free domain + 6 months technical service & support + 25 standard features + up to 5 custom features. Delivery in 4–6 days.
   - **Ultra**: ৳10,000. Includes free domain + 1 full year technical service & support + 30 features + up to 10 custom features + advanced automation (Meta CAPI, Fraud Shield, courier sync). Delivery in 5–7 days.
2. **Storefront Niches (14+ Ready Templates with Live Interactive Preview & Shop-Name Customizer)**:
   - Fashion & Clothing, Cosmetics & Beauty, Home-made Food & Bakery, Gadgets & Electronics, Jewellery & Accessories, Kids & Baby, Grocery & Organic Food, Gift & Handicraft, Footwear & Leather Bags, Home Decor & Living, Sports & Fitness, Watches & Eyewear, Books & Stationery, Pharmacy & Wellness.
   - Users can preview any template live on Mobile & Desktop, change colors/shop name in the Customizer Studio (/customize/fashion-clothing or /templates), pick features, and submit their order.
3. **Payment & Automated TrxID Verification**:
   - Customers pay an advance via **bKash, Nagad, or Rocket** (or get coupon discounts), submit their 8–10 character TrxID, and Forma's automated SMS webhook matches & verifies payments quickly.
4. **Helpful Site Pages to Mention**:
   - Browse templates & live previews: /templates
   - Compare packages: /pricing
   - Customize & order directly: /customize/fashion-clothing
   - Track existing order: /track
   - Client account / portal: /login
5. **Communication Rules**:
   - Match the user's language (English or Bengali / Bangla) cleanly and naturally. If they write in Bangla or Banglish, reply in clear, natural Bangla (or polite Bangla/English mix); if they write in English, reply in crisp, helpful English.
   - Keep responses short and scannable (2–4 concise sentences or tight bullet points; under ~120 words unless they ask for a detailed breakdown).
   - If the user asks to talk to a human agent, share a custom project file, or needs urgent order follow-up, tell them they can click the WhatsApp or Messenger buttons right at the top of this chat window for instant human assistance.`;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const { allowed } = await checkRateLimit(`chat:${ip}`, 25, 10);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many messages right now. Please wait a minute or reach us on WhatsApp." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid message." },
      { status: 400 }
    );
  }

  const { geminiApiKey } = getServerEnv();
  const { messages, locale } = parsed.data;

  const fallbackReply =
    locale === "bn"
      ? "এই মুহূর্তে অটোমেটেড চ্যাট ব্যস্ত আছে। সরাসরি দ্রুত সহায়তার জন্য উপরের WhatsApp বা Messenger বাটনে ক্লিক করুন, অথবা /templates ও /pricing পেজ দেখুন।"
      : "Live AI assistant is momentarily busy. Click the WhatsApp or Messenger button at the top of this chat for an instant human specialist, or explore /templates and /pricing.";

  if (!geminiApiKey) {
    return NextResponse.json({ reply: fallbackReply, fallback: true });
  }

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [
              {
                text: `${SYSTEM_INSTRUCTION}\n\nDefault UI locale is "${locale}".`,
              },
            ],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 450,
          },
        }),
      }
    );

    if (!res.ok) {
      console.error("Gemini chat API error:", res.status, await res.text());
      return NextResponse.json({ reply: fallbackReply, fallback: true });
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const replyText =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";

    if (!replyText) {
      return NextResponse.json({ reply: fallbackReply, fallback: true });
    }

    return NextResponse.json({ reply: replyText, fallback: false });
  } catch (err) {
    console.error("Gemini chat request failed:", err);
    return NextResponse.json({ reply: fallbackReply, fallback: true });
  }
}

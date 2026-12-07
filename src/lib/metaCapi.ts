import crypto from "node:crypto";
import { getServerEnv } from "@/lib/env";

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function sendMetaCapiOrderEvents({
  pixelId,
  accessToken,
  eventId,
  orderCode,
  total,
  phone,
  email,
  fbp,
  fbc,
  clientIp,
  userAgent,
  sourceUrl,
}: {
  pixelId: string;
  accessToken: string;
  eventId: string;
  orderCode: string;
  total: number;
  phone: string;
  email?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  clientIp: string;
  userAgent: string;
  sourceUrl: string;
}) {
  const token = accessToken || getServerEnv().metaCapiToken;
  if (!pixelId || !token) return;

  const userData: Record<string, unknown> = {
    ph: [sha256Hex(`88${phone.replace(/[^\d]/g, "")}`)],
    client_ip_address: clientIp,
    client_user_agent: userAgent,
  };
  if (email) userData.em = [sha256Hex(email)];
  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;

  const eventTime = Math.floor(Date.now() / 1000);
  const payload = {
    data: [
      {
        event_name: "Purchase",
        event_time: eventTime,
        event_id: eventId,
        action_source: "website",
        event_source_url: sourceUrl,
        user_data: userData,
        custom_data: {
          currency: "BDT",
          value: total,
          order_id: orderCode,
        },
      },
      {
        event_name: "Lead",
        event_time: eventTime,
        event_id: `${eventId}_lead`,
        action_source: "website",
        event_source_url: sourceUrl,
        user_data: userData,
        custom_data: {
          currency: "BDT",
          value: total,
          order_id: orderCode,
        },
      },
    ],
  };

  try {
    await fetch(
      `https://graph.facebook.com/v20.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
  } catch (err) {
    console.error("Meta CAPI error:", err);
  }
}

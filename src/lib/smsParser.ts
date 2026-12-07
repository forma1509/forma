import type { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface ParsedMfsSms {
  provider: "bkash" | "nagad" | "rocket" | "unknown";
  trxid: string;
  amount: number;
  sender: string;
}

const BN_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BN_DIGITS[ch] ?? ch);
}

/**
 * Parses Bangladeshi mobile financial service payment SMS notifications
 * (bKash, Nagad, Rocket) in English or Bengali numerals.
 *
 * Examples:
 * - "You have received Tk 2,500.00 from 01712345678. Ref . Fee Tk 0.00. Balance Tk 12,500.00. TrxID BC84K2M9Q1 at 07/12/2026"
 * - "Money Received. Amount: Tk 3000.00 Sender: 01812345678 Ref: FM-2612 TxnID: 71AB2C9F Balance: Tk 9000.00"
 */
export function parseMfsPaymentSms(rawMessage: string): ParsedMfsSms {
  const normalized = normalizeDigits(rawMessage.trim());
  const lower = normalized.toLowerCase();

  let provider: ParsedMfsSms["provider"] = "unknown";
  if (lower.includes("bkash") || (lower.includes("trxid") && lower.includes("you have received"))) {
    provider = "bkash";
  } else if (lower.includes("nagad") || lower.includes("txnid") || lower.includes("money received")) {
    provider = "nagad";
  } else if (lower.includes("rocket") || lower.includes("dbbl")) {
    provider = "rocket";
  }

  // Extract TrxID / TxnID / Transaction ID
  const trxMatch = normalized.match(
    /(?:trx\s*id|txn\s*id|transaction\s*id|trx|txn)\s*[:#\-]?\s*([A-Za-z0-9]{6,20})/i
  );
  const parsedTrxid = trxMatch ? trxMatch[1].toUpperCase() : "";

  // Extract received amount (prioritize "received Tk X" or "Amount: Tk X" before Balance Tk)
  const amountMatch =
    normalized.match(/(?:received|amount)\s*[:\-]?\s*(?:tk|bdt|৳)\.?\s*([\d,]+(?:\.\d{1,2})?)/i) ??
    normalized.match(/(?:tk|bdt|৳)\.?\s*([\d,]+(?:\.\d{1,2})?)/i);
  const amount = amountMatch
    ? Math.round(Number(amountMatch[1].replace(/,/g, "")) || 0)
    : 0;

  // Extract BD phone number 01XXXXXXXXX
  const phoneMatch = normalized.match(/(?:\+?88)?(01[3-9]\d{8})/);
  const sender = phoneMatch ? phoneMatch[1] : "";

  return {
    provider,
    trxid: parsedTrxid,
    amount,
    sender,
  };
}

/**
 * Matches a submitted order payment TrxID against unmatched incoming SMS logs,
 * OR matches a newly arrived SMS against pending order_payments.
 */
export async function tryVerifyOrderPaymentFromSms(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  { orderId, trxid, expectedAmount }: { orderId: string; trxid: string; expectedAmount: number }
): Promise<{ matched: boolean; smsLogId?: string; provider?: string }> {
  const cleanTrx = trxid.trim().toUpperCase();
  if (!cleanTrx || cleanTrx.length < 4) return { matched: false };

  const { data: logs } = await admin
    .from("payment_sms_logs")
    .select("id, provider, parsed_trxid, parsed_amount, status")
    .ilike("parsed_trxid", cleanTrx)
    .eq("status", "unmatched")
    .limit(5);

  const match = (logs ?? []).find(
    (log: { id: string; parsed_amount: number }) =>
      log.parsed_amount >= Math.max(1, Math.floor(expectedAmount * 0.98))
  );

  if (!match) return { matched: false };

  const nowIso = new Date().toISOString();

  await Promise.all([
    admin
      .from("payment_sms_logs")
      .update({ status: "matched", matched_order_id: orderId })
      .eq("id", match.id),
    admin
      .from("order_payments")
      .update({ verified_at: nowIso })
      .eq("order_id", orderId)
      .ilike("trxid", cleanTrx),
    admin
      .from("orders")
      .update({ payment_status: "verified", status: "advance_verified" })
      .eq("id", orderId),
    admin.from("order_status_history").insert({
      order_id: orderId,
      from_status: "payment_pending",
      to_status: "advance_verified",
      note: `Auto-verified via ${match.provider.toUpperCase()} SMS TrxID ${cleanTrx} (৳${match.parsed_amount})`,
    }),
  ]);

  return { matched: true, smsLogId: match.id, provider: match.provider };
}

export async function ingestAndMatchSms(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  rawMessage: string,
  receivedAt?: string
): Promise<{
  parsed: ParsedMfsSms;
  matchedOrderId: string | null;
  matchedOrderCode: string | null;
  status: "matched" | "unmatched" | "ignored";
}> {
  const parsed = parseMfsPaymentSms(rawMessage);
  if (!parsed.trxid || parsed.amount <= 0) {
    await admin.from("payment_sms_logs").insert({
      provider: parsed.provider,
      raw_message: rawMessage.slice(0, 1000),
      parsed_trxid: parsed.trxid,
      parsed_amount: parsed.amount,
      parsed_sender: parsed.sender,
      status: "ignored",
      received_at: receivedAt || new Date().toISOString(),
    });
    return { parsed, matchedOrderId: null, matchedOrderCode: null, status: "ignored" };
  }

  // Look for pending payment with matching TrxID
  const { data: candidates } = await admin
    .from("order_payments")
    .select("id, order_id, trxid, amount, verified_at")
    .ilike("trxid", parsed.trxid)
    .is("verified_at", null)
    .limit(5);

  const matchedPayment = (candidates ?? []).find(
    (p: { amount: number }) => parsed.amount >= Math.max(1, Math.floor(p.amount * 0.98))
  );

  if (matchedPayment) {
    const { data: orderRow } = await admin
      .from("orders")
      .select("id, order_code, status")
      .eq("id", matchedPayment.order_id)
      .maybeSingle();

    const nowIso = new Date().toISOString();
    const { data: smsRow } = await admin
      .from("payment_sms_logs")
      .insert({
        provider: parsed.provider,
        raw_message: rawMessage.slice(0, 1000),
        parsed_trxid: parsed.trxid,
        parsed_amount: parsed.amount,
        parsed_sender: parsed.sender,
        matched_order_id: matchedPayment.order_id,
        status: "matched",
        received_at: receivedAt || nowIso,
      })
      .select("id")
      .single();

    await Promise.all([
      admin
        .from("order_payments")
        .update({ verified_at: nowIso })
        .eq("id", matchedPayment.id),
      admin
        .from("orders")
        .update({
          payment_status: "verified",
          status:
            orderRow?.status === "new" || orderRow?.status === "payment_pending"
              ? "advance_verified"
              : orderRow?.status ?? "advance_verified",
        })
        .eq("id", matchedPayment.order_id),
      admin.from("order_status_history").insert({
        order_id: matchedPayment.order_id,
        from_status: orderRow?.status ?? "payment_pending",
        to_status: "advance_verified",
        note: `Auto-verified via ${parsed.provider.toUpperCase()} SMS (${parsed.trxid}, ৳${parsed.amount}) [log:${smsRow?.id ?? ""}]`,
      }),
    ]);

    return {
      parsed,
      matchedOrderId: matchedPayment.order_id,
      matchedOrderCode: orderRow?.order_code ?? null,
      status: "matched",
    };
  }

  await admin.from("payment_sms_logs").insert({
    provider: parsed.provider,
    raw_message: rawMessage.slice(0, 1000),
    parsed_trxid: parsed.trxid,
    parsed_amount: parsed.amount,
    parsed_sender: parsed.sender,
    status: "unmatched",
    received_at: receivedAt || new Date().toISOString(),
  });

  return { parsed, matchedOrderId: null, matchedOrderCode: null, status: "unmatched" };
}

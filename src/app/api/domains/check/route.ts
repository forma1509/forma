import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export type DomainStatus = "available" | "taken" | "unknown";

export interface DomainCheckResult {
  domain: string;
  tld: string;
  status: DomainStatus;
  source: "rdap" | "dns";
  includedInPro: boolean;
  addonPrice: number;
  note: string;
}

const STANDARD_TLDS = [
  { tld: ".com", addonPrice: 1000 },
  { tld: ".com.bd", addonPrice: 1200 },
  { tld: ".store", addonPrice: 1000 },
  { tld: ".shop", addonPrice: 1000 },
  { tld: ".net", addonPrice: 1200 },
  { tld: ".bd", addonPrice: 1200 },
];

function sanitizeInput(raw: string): { base: string; explicitTld: string | null } {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0] ?? "";

  const dotIdx = cleaned.indexOf(".");
  if (dotIdx > 0) {
    const rawBase = cleaned.slice(0, dotIdx).replace(/[^a-z0-9-]/g, "");
    const rawTld = "." + cleaned.slice(dotIdx + 1).replace(/[^a-z0-9.]/g, "");
    return {
      base: rawBase.replace(/^-+|-+$/g, "").slice(0, 40),
      explicitTld: rawTld.length >= 3 && rawTld.length <= 16 ? rawTld : null,
    };
  }

  return {
    base: cleaned
      .replace(/[^a-z0-9-]+/g, "")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40),
    explicitTld: null,
  };
}

async function checkViaDns(domain: string): Promise<DomainStatus> {
  try {
    const [nsRes, aRes] = await Promise.all([
      fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=NS`, {
        headers: { Accept: "application/dns-json" },
        signal: AbortSignal.timeout(4000),
      }),
      fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=A`, {
        headers: { Accept: "application/dns-json" },
        signal: AbortSignal.timeout(4000),
      }),
    ]);

    if (!nsRes.ok && !aRes.ok) return "unknown";

    const nsData = nsRes.ok
      ? ((await nsRes.json()) as { Status?: number; Answer?: unknown[]; Authority?: Array<{ type?: number }> })
      : null;
    const aData = aRes.ok
      ? ((await aRes.json()) as { Status?: number; Answer?: unknown[] })
      : null;

    if ((nsData?.Answer && nsData.Answer.length > 0) || (aData?.Answer && aData.Answer.length > 0)) {
      return "taken";
    }
    if (nsData?.Status === 3 || aData?.Status === 3) {
      return "available";
    }
    if (nsData?.Status === 0 && (!nsData.Answer || nsData.Answer.length === 0)) {
      // No NS or A records found
      return "available";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

async function checkSingleDomain(domain: string, tld: string, addonPrice: number): Promise<DomainCheckResult> {
  // .com & .net via authoritative Verisign RDAP; others via rdap.org; .bd/.com.bd via DNS
  let rdapUrl: string | null = null;
  if (tld === ".com") {
    rdapUrl = `https://rdap.verisign.com/com/v1/domain/${encodeURIComponent(domain)}`;
  } else if (tld === ".net") {
    rdapUrl = `https://rdap.verisign.com/net/v1/domain/${encodeURIComponent(domain)}`;
  } else if (!tld.endsWith(".bd")) {
    rdapUrl = `https://rdap.org/domain/${encodeURIComponent(domain)}`;
  }

  if (rdapUrl) {
    try {
      const res = await fetch(rdapUrl, {
        headers: { Accept: "application/rdap+json, application/json" },
        signal: AbortSignal.timeout(4500),
      });
      if (res.status === 404) {
        return {
          domain,
          tld,
          status: "available",
          source: "rdap",
          includedInPro: true,
          addonPrice,
          note: "Registry verified available",
        };
      }
      if (res.status === 200) {
        return {
          domain,
          tld,
          status: "taken",
          source: "rdap",
          includedInPro: true,
          addonPrice,
          note: "Already registered",
        };
      }
    } catch {
      // Fallback to DNS check below
    }
  }

  const dnsStatus = await checkViaDns(domain);
  return {
    domain,
    tld,
    status: dnsStatus,
    source: "dns",
    includedInPro: tld !== ".com.bd" && tld !== ".bd",
    addonPrice,
    note:
      dnsStatus === "available"
        ? tld.endsWith(".bd")
          ? "No active DNS found (BTCL confirmation on order)"
          : "DNS verified available"
        : dnsStatus === "taken"
          ? "Already registered"
          : "Unable to verify live — team will confirm",
  };
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const { allowed } = await checkRateLimit(`domain:${ip}`, 40, 10);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many domain lookups right now. Please wait a moment." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q") ?? "";
  const { base, explicitTld } = sanitizeInput(rawQuery);

  if (!base || base.length < 2) {
    return NextResponse.json(
      { error: "Enter at least 2 letters or numbers for your shop domain." },
      { status: 400 }
    );
  }

  const targets = [...STANDARD_TLDS];
  if (explicitTld && !targets.some((t) => t.tld === explicitTld)) {
    targets.unshift({ tld: explicitTld, addonPrice: 1200 });
  } else if (explicitTld) {
    // Move explicit TLD to the top
    const idx = targets.findIndex((t) => t.tld === explicitTld);
    if (idx > 0) {
      const [item] = targets.splice(idx, 1);
      targets.unshift(item);
    }
  }

  const results = await Promise.all(
    targets.map((item) => checkSingleDomain(`${base}${item.tld}`, item.tld, item.addonPrice))
  );

  // If primary .com is taken, proactively check smart alternatives
  let alternatives: DomainCheckResult[] = [];
  const comResult = results.find((r) => r.tld === ".com");
  if (comResult?.status === "taken") {
    const altBases = [`${base}bd`, `get${base}`, `${base}shop`].filter((b) => b.length <= 42);
    const altChecks = await Promise.all(
      altBases.map((alt) => checkSingleDomain(`${alt}.com`, ".com", 1000))
    );
    alternatives = altChecks.filter((a) => a.status === "available").slice(0, 3);
  }

  return NextResponse.json({
    query: base,
    results,
    alternatives,
  });
}

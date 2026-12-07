"use client";

export const UTM_STORAGE_KEY = "forma_utm_tracking";
export const COOKIE_CONSENT_KEY = "forma_cookie_consent";

type WindowWithTrackers = Window & {
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

export function hasTrackingConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function trackMetaEvent(
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string
) {
  if (typeof window === "undefined" || !hasTrackingConsent()) return;
  const w = window as WindowWithTrackers;
  if (typeof w.fbq !== "function") return;
  if (eventId) {
    w.fbq("track", eventName, params ?? {}, { eventID: eventId });
  } else {
    w.fbq("track", eventName, params ?? {});
  }
}

export function trackGaEvent(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || !hasTrackingConsent()) return;
  const w = window as WindowWithTrackers;
  if (typeof w.gtag !== "function") return;
  w.gtag("event", eventName, params ?? {});
}

export function trackContactClick(channel: "whatsapp" | "messenger" | "phone") {
  trackMetaEvent("Contact", { content_name: channel });
  trackGaEvent("contact", { method: channel });
}

export function captureUtmAndFbCookies() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const existingRaw = window.localStorage.getItem(UTM_STORAGE_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, string>) : {};

    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
    let changed = false;
    for (const k of keys) {
      const val = params.get(k);
      if (val && !existing[k]) {
        existing[k] = val.slice(0, 200);
        changed = true;
      }
    }

    const cookies = document.cookie.split(";").map((c) => c.trim());
    for (const c of cookies) {
      if (c.startsWith("_fbp=") && !existing.fbp) {
        existing.fbp = decodeURIComponent(c.slice(5));
        changed = true;
      }
      if (c.startsWith("_fbc=") && !existing.fbc) {
        existing.fbc = decodeURIComponent(c.slice(5));
        changed = true;
      }
    }

    if (changed || !existingRaw) {
      window.localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(existing));
    }
  } catch {
    // Ignore storage errors
  }
}

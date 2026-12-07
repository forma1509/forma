import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface PublicSiteSettings {
  businessName: string;
  taglineBn: string;
  taglineEn: string;
  logoPrimaryUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  primaryColor: string;
  inkColor: string;
  paperColor: string;
  fontPreset: "agency" | "tech" | "classic";
  phone: string;
  whatsappNumber: string;
  messengerUrl: string;
  email: string;
  addressBn: string;
  addressEn: string;
  officeHoursBn: string;
  officeHoursEn: string;
  facebookUrl: string;
  instagramUrl: string;
  advancePercent: number;
  defaultDeliveryDays: number;
  payLaterEnabled: boolean;
  seoTitleBn: string;
  seoTitleEn: string;
  seoDescriptionBn: string;
  seoDescriptionEn: string;
  metaPixelId: string;
  ga4Id: string;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicSiteSettings = {
  businessName: "Forma",
  taglineBn: "Design yours. We build it.",
  taglineEn: "Design yours. We build it.",
  logoPrimaryUrl: "/brand/svg/forma-logo-primary.svg",
  logoDarkUrl: "/brand/svg/forma-logo-on-dark.svg",
  faviconUrl: "/favicon/favicon.svg",
  primaryColor: "#E8590C",
  inkColor: "#121829",
  paperColor: "#F5F3F0",
  fontPreset: "agency",
  phone: "+880 1700-000000",
  whatsappNumber: "8801700000000",
  messengerUrl: "https://m.me/forma",
  email: "hello@forma.com.bd",
  addressBn: "ঢাকা, বাংলাদেশ",
  addressEn: "Dhaka, Bangladesh",
  officeHoursBn: "শনি – বৃহস্পতি, সকাল ১০টা – রাত ৮টা",
  officeHoursEn: "Sat – Thu, 10:00 AM – 8:00 PM",
  facebookUrl: "https://facebook.com",
  instagramUrl: "https://instagram.com",
  advancePercent: 50,
  defaultDeliveryDays: 4,
  payLaterEnabled: true,
  seoTitleBn: "Forma — আপনার ফেসবুক পেজের অর্ডার এখন নিজের ওয়েবসাইটে",
  seoTitleEn: "Forma — Design yours. We build it.",
  seoDescriptionBn:
    "পছন্দের টেমপ্লেট কাস্টমাইজ করুন, ফিচার বেছে নিন — আমরাই আপনার ব্যবসার সম্পূর্ণ ই-কমার্স ওয়েবসাইট তৈরি করে দেব।",
  seoDescriptionEn:
    "Customize a ready-made store template in minutes and let Forma build your complete e-commerce website.",
  metaPixelId: "",
  ga4Id: "",
};

export interface PublicPaymentBadge {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
}

export async function getPublicSiteSettings(): Promise<{
  settings: PublicSiteSettings;
  paymentBadges: PublicPaymentBadge[];
}> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        settings: DEFAULT_PUBLIC_SETTINGS,
        paymentBadges: [
          { id: "bkash", slug: "bkash", name: "bKash", logo_url: null },
          { id: "nagad", slug: "nagad", name: "Nagad", logo_url: null },
          { id: "rocket", slug: "rocket", name: "Rocket", logo_url: null },
        ],
      };
    }

    const [{ data: rows }, { data: methods }] = await Promise.all([
      supabase.from("public_settings").select("key, value"),
      supabase
        .from("payment_methods")
        .select("id, slug, name, logo_url")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    const map = new Map<string, unknown>();
    (rows ?? []).forEach((row: { key: string; value: unknown }) => {
      map.set(row.key, row.value);
    });

    const str = (key: string, fallback: string) => {
      const val = map.get(key);
      return typeof val === "string" && val.trim().length > 0 ? val : fallback;
    };
    const num = (key: string, fallback: number) => {
      const val = map.get(key);
      return typeof val === "number" && Number.isFinite(val) ? val : fallback;
    };
    const bool = (key: string, fallback: boolean) => {
      const val = map.get(key);
      return typeof val === "boolean" ? val : fallback;
    };

    return {
      settings: {
        businessName: str("business_name", DEFAULT_PUBLIC_SETTINGS.businessName),
        taglineBn: str("tagline_bn", DEFAULT_PUBLIC_SETTINGS.taglineBn),
        taglineEn: str("tagline_en", DEFAULT_PUBLIC_SETTINGS.taglineEn),
        logoPrimaryUrl: str("logo_primary_url", DEFAULT_PUBLIC_SETTINGS.logoPrimaryUrl),
        logoDarkUrl: str("logo_dark_url", DEFAULT_PUBLIC_SETTINGS.logoDarkUrl),
        faviconUrl: str("favicon_url", DEFAULT_PUBLIC_SETTINGS.faviconUrl),
        primaryColor: str("primary_color", DEFAULT_PUBLIC_SETTINGS.primaryColor),
        inkColor: str("ink_color", DEFAULT_PUBLIC_SETTINGS.inkColor),
        paperColor: str("paper_color", DEFAULT_PUBLIC_SETTINGS.paperColor),
        fontPreset: ((): "agency" | "tech" | "classic" => {
          const fp = str("font_preset", "agency");
          return fp === "tech" || fp === "classic" ? fp : "agency";
        })(),
        phone: str("phone", DEFAULT_PUBLIC_SETTINGS.phone),
        whatsappNumber: str("whatsapp_number", DEFAULT_PUBLIC_SETTINGS.whatsappNumber),
        messengerUrl: str("messenger_url", DEFAULT_PUBLIC_SETTINGS.messengerUrl),
        email: str("email", DEFAULT_PUBLIC_SETTINGS.email),
        addressBn: str("address_bn", DEFAULT_PUBLIC_SETTINGS.addressBn),
        addressEn: str("address_en", DEFAULT_PUBLIC_SETTINGS.addressEn),
        officeHoursBn: str("office_hours_bn", DEFAULT_PUBLIC_SETTINGS.officeHoursBn),
        officeHoursEn: str("office_hours_en", DEFAULT_PUBLIC_SETTINGS.officeHoursEn),
        facebookUrl: str("facebook_url", DEFAULT_PUBLIC_SETTINGS.facebookUrl),
        instagramUrl: str("instagram_url", DEFAULT_PUBLIC_SETTINGS.instagramUrl),
        advancePercent: num("advance_percent", DEFAULT_PUBLIC_SETTINGS.advancePercent),
        defaultDeliveryDays: num("default_delivery_days", DEFAULT_PUBLIC_SETTINGS.defaultDeliveryDays),
        payLaterEnabled: bool("pay_later_enabled", DEFAULT_PUBLIC_SETTINGS.payLaterEnabled),
        seoTitleBn: str("seo_title_bn", DEFAULT_PUBLIC_SETTINGS.seoTitleBn),
        seoTitleEn: str("seo_title_en", DEFAULT_PUBLIC_SETTINGS.seoTitleEn),
        seoDescriptionBn: str("seo_description_bn", DEFAULT_PUBLIC_SETTINGS.seoDescriptionBn),
        seoDescriptionEn: str("seo_description_en", DEFAULT_PUBLIC_SETTINGS.seoDescriptionEn),
        metaPixelId: str("meta_pixel_id", ""),
        ga4Id: str("ga4_id", ""),
      },
      paymentBadges:
        methods && methods.length > 0
          ? methods
          : [
              { id: "bkash", slug: "bkash", name: "bKash", logo_url: null },
              { id: "nagad", slug: "nagad", name: "Nagad", logo_url: null },
              { id: "rocket", slug: "rocket", name: "Rocket", logo_url: null },
            ],
    };
  } catch {
    return {
      settings: DEFAULT_PUBLIC_SETTINGS,
      paymentBadges: [
        { id: "bkash", slug: "bkash", name: "bKash", logo_url: null },
        { id: "nagad", slug: "nagad", name: "Nagad", logo_url: null },
        { id: "rocket", slug: "rocket", name: "Rocket", logo_url: null },
      ],
    };
  }
}

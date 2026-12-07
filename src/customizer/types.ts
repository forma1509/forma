import type { PublicTemplate } from "@/lib/catalog";

export interface CustomizerProduct {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  storagePath?: string;
}

export interface CustomizerUploadedAsset {
  kind: "logo" | "hero" | "product";
  storagePath: string;
  previewUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CustomizerState {
  draftToken: string;
  templateSlug: string;
  templateId: string;
  // Step 1: Business info
  shopName: string;
  tagline: string;
  businessType: string;
  facebookUrl: string;
  whatsappNumber: string;
  address: string;
  deliveryAreas: string;
  // Step 2: Logo & brand
  logoMode: "upload" | "design_for_me" | "none";
  logoUrl: string;
  logoStoragePath: string;
  primaryColor: string;
  accentColor: string;
  fontPair: "modern-bangla" | "classic-bangla" | "warm-bangla" | "tech-clean";
  // Step 3: Home page
  heroPreset: "solid" | "gradient-warm" | "editorial-split" | "custom-upload";
  heroImageUrl: string;
  heroStoragePath: string;
  heroTitle: string;
  heroSubtitle: string;
  homeSections: string[]; // ordered & enabled sections
  // Step 4: Products
  categoryCount: number;
  approxProductCount: string;
  categories: string[];
  productsLaterOnWhatsapp: boolean;
  sampleProducts: CustomizerProduct[];
  // Step 5: Pages & content
  includedPages: string[];
  aboutText: string;
  policyMode: "preset_standard" | "preset_strict" | "custom";
  policyText: string;
  // Optional feature add-on from Step 2 ("design_for_me" logo = ৳500)
  selectedFeatureSlugs: string[];
}

export const ALL_HOME_SECTIONS = [
  "featured",
  "categories",
  "offers",
  "reviews",
  "about",
  "faq",
] as const;

export const FONT_PAIRS: Array<{
  id: CustomizerState["fontPair"];
  nameBn: string;
  nameEn: string;
  sample: string;
}> = [
  {
    id: "modern-bangla",
    nameBn: "মডার্ন বাংলা (Hind Siliguri + Plus Jakarta)",
    nameEn: "Modern Bangla (Hind Siliguri + Plus Jakarta)",
    sample: "সহজ ও পরিষ্কার আধুনিক ফন্ট",
  },
  {
    id: "classic-bangla",
    nameBn: "ক্লাসিক বুটিক (Soft & Balanced)",
    nameEn: "Classic Boutique (Soft & Balanced)",
    sample: "ফ্যাশন ও বিউটি স্টোরের জন্য",
  },
  {
    id: "warm-bangla",
    nameBn: "ওয়ার্ম ও ফ্রেন্ডলি (Home & Craft)",
    nameEn: "Warm & Friendly (Home & Craft)",
    sample: "খাবার ও গিফট শপের জন্য উষ্ণ স্টাইল",
  },
  {
    id: "tech-clean",
    nameBn: "টেক ও শার্প (Crisp Geometric)",
    nameEn: "Tech & Sharp (Crisp Geometric)",
    sample: "গ্যাজেট ও ইলেকট্রনিক্সের জন্য",
  },
];

export const COLOR_PRESETS: Record<string, Array<{ name: string; primary: string; accent: string }>> = {
  fashion: [
    { name: "Ink & Terracotta", primary: "#121829", accent: "#E8590C" },
    { name: "Emerald & Gold", primary: "#064E3B", accent: "#D97706" },
    { name: "Plum & Rose", primary: "#4C1D95", accent: "#DB2777" },
  ],
  cosmetics: [
    { name: "Berry & Coral", primary: "#831843", accent: "#E8590C" },
    { name: "Sage & Ink", primary: "#1E3A3A", accent: "#0D9488" },
    { name: "Midnight & Rose", primary: "#1E1B4B", accent: "#E11D48" },
  ],
  food: [
    { name: "Cocoa & Saffron", primary: "#78350F", accent: "#E8590C" },
    { name: "Olive & Amber", primary: "#365314", accent: "#D97706" },
    { name: "Chili & Ink", primary: "#7F1D1D", accent: "#EA580C" },
  ],
  gadgets: [
    { name: "Slate & Orange", primary: "#0F172A", accent: "#E8590C" },
    { name: "Carbon & Cyan", primary: "#18181B", accent: "#0284C7" },
    { name: "Navy & Lime", primary: "#1E293B", accent: "#16A34A" },
  ],
};

export function getColorPresetsForType(shopType: string) {
  return (
    COLOR_PRESETS[shopType] ?? [
      { name: "Forma Classic", primary: "#121829", accent: "#E8590C" },
      { name: "Forest & Amber", primary: "#14532D", accent: "#D97706" },
      { name: "Ocean & Coral", primary: "#0C4A6E", accent: "#F97316" },
    ]
  );
}

export function createInitialCustomizerState(
  template: PublicTemplate,
  draftToken: string
): CustomizerState {
  const validFont = FONT_PAIRS.some((f) => f.id === template.default_config.fontPair)
    ? (template.default_config.fontPair as CustomizerState["fontPair"])
    : "modern-bangla";

  return {
    draftToken,
    templateSlug: template.slug,
    templateId: template.id,
    shopName: "",
    tagline: "",
    businessType: template.shop_type,
    facebookUrl: "",
    whatsappNumber: "",
    address: "",
    deliveryAreas: "ঢাকা ও সারা বাংলাদেশ",
    logoMode: "none",
    logoUrl: "",
    logoStoragePath: "",
    primaryColor: template.default_config.primaryColor || "#121829",
    accentColor: template.default_config.accentColor || "#E8590C",
    fontPair: validFont,
    heroPreset: "solid",
    heroImageUrl: "",
    heroStoragePath: "",
    heroTitle: template.default_config.heroTitle || "",
    heroSubtitle: template.default_config.heroSubtitle || "",
    homeSections: (template.default_config.homeSections ?? ["featured", "categories", "offers"]).filter(
      (s) => s !== "hero"
    ),
    categoryCount: 4,
    approxProductCount: "10-30",
    categories: [],
    productsLaterOnWhatsapp: false,
    sampleProducts: [],
    includedPages: template.included_pages?.length
      ? template.included_pages
      : ["home", "shop", "category", "product", "cart", "checkout", "success", "track", "about", "contact", "policies"],
    aboutText: "",
    policyMode: "preset_standard",
    policyText:
      "পণ্য ডেলিভারির পর কোনো ত্রুটি থাকলে ৩ দিনের মধ্যে পরিবর্তন বা রিটার্ন করা যাবে।",
    selectedFeatureSlugs: [],
  };
}

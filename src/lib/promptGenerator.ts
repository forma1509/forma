import type { CustomizerState } from "@/customizer/types";

export const DEFAULT_MASTER_BUILD_PROMPT = `You are a senior web developer. Build a complete, production-ready e-commerce website for a Bangladeshi small business. Order {{order_code}}.

BUSINESS: {{business_name}} — "{{tagline}}" ({{business_type}}). Contact: {{contact_info}}. Social: {{social_links}}.

DESIGN: Base it on the "{{template_name}}" layout. {{template_snippet}} Brand colours: {{brand_colors}}. Fonts: {{fonts}}. Logo: {{logo_url}}. Hero: {{hero}}. Home page sections in this order: {{home_sections}}.

PAGES: {{pages}}. Policies: {{policies}}.

CATALOGUE: Categories: {{categories}}. Sample products: {{sample_products}}.

FEATURES (all required, working end to end):
{{features_list}}
{{feature_snippets}}

PAYMENTS shown at checkout: {{payment_methods_for_site}}. Delivery charges: {{delivery_zones}}.

LANGUAGES: {{languages}}. DOMAIN: {{domain}}.

CUSTOMER NOTES: {{customer_notes}}. FILES: {{uploads}}.

Requirements: mobile-first (perfect at 360 px), fast (Lighthouse 90+), Bangla text and ৳ prices, an admin dashboard for the shop owner to manage products, orders, delivery charges and payment numbers, order notifications by email, SEO basics, secure forms, and a short owner guide in Bangla.`;

export interface PromptBuildInput {
  masterTemplate?: string | null;
  orderCode: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string | null;
  district: string;
  businessName: string;
  businessType: string;
  templateName: string;
  templateSnippet: string;
  config: Partial<CustomizerState>;
  features: Array<{
    name_en: string;
    slug: string;
    prompt_snippet: string;
  }>;
  paymentMethodsForSite: string[];
  domainChoice: string;
  domainName?: string | null;
  domainSuggestions?: string[];
  customerNotes?: string | null;
  uploads: Array<{
    kind: string;
    file_name: string;
    storage_path: string;
  }>;
}

/**
 * Server-only AI build prompt generator.
 * Never import this module from Client Components or return its output to public APIs.
 */
export function buildOrderPrompt(input: PromptBuildInput): string {
  const master = input.masterTemplate?.trim() || DEFAULT_MASTER_BUILD_PROMPT;
  const cfg = input.config;

  const brandColors = `Primary ${cfg.primaryColor || "#121829"}, Accent ${cfg.accentColor || "#E8590C"}`;
  const fonts = cfg.fontPair || "modern-bangla (Hind Siliguri + Plus Jakarta Sans)";
  const logoInfo =
    cfg.logoMode === "design_for_me"
      ? "Customer requested Forma to design a custom logo (add-on selected)."
      : cfg.logoStoragePath || "Use clean typography wordmark until logo is provided.";

  const hero = [
    `Style: ${cfg.heroPreset || "solid"}`,
    `Headline: "${cfg.heroTitle || input.businessName}"`,
    `Sub-headline: "${cfg.heroSubtitle || cfg.tagline || ""}"`,
    cfg.heroStoragePath ? `Hero banner file: ${cfg.heroStoragePath}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const homeSections =
    cfg.homeSections && cfg.homeSections.length > 0
      ? ["hero", ...cfg.homeSections].join(" -> ")
      : "hero -> featured -> categories -> offers -> about -> faq";

  const pages =
    cfg.includedPages && cfg.includedPages.length > 0
      ? cfg.includedPages.join(", ")
      : "home, shop, category, product, cart, checkout, success, track, about, contact, policies";

  const categories =
    cfg.categories && cfg.categories.length > 0
      ? `${cfg.categories.join(", ")} (approx ${cfg.approxProductCount || "10-30"} products total)`
      : `Approx ${cfg.categoryCount || 4} categories, ${cfg.approxProductCount || "10-30"} products`;

  const sampleProducts = cfg.productsLaterOnWhatsapp
    ? "Customer will share product photos and prices later on WhatsApp."
    : cfg.sampleProducts && cfg.sampleProducts.length > 0
      ? cfg.sampleProducts
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.name} — ৳${p.price}${p.storagePath ? ` (image: ${p.storagePath})` : ""}`
          )
          .join("; ")
      : "Use tasteful category-appropriate placeholder products until seller adds theirs.";

  const featuresList = input.features.map((f) => `- ${f.name_en} (${f.slug})`).join("\n");
  const featureSnippets = input.features
    .filter((f) => f.prompt_snippet?.trim())
    .map((f) => `- [${f.name_en}]: ${f.prompt_snippet.trim()}`)
    .join("\n");

  const hasBilingual = input.features.some((f) => f.slug === "bilingual-switch");
  const languages = hasBilingual
    ? "Bangla (default) + English switchable"
    : "Bangla (primary)";

  const domain =
    input.domainChoice === "has_domain"
      ? `Customer owns domain: ${input.domainName || "TBD"}`
      : `Customer needs a new domain; preferred choices: ${(input.domainSuggestions ?? []).filter(Boolean).join(", ") || "suggest based on business name"}`;

  const policies = [
    cfg.aboutText ? `About: ${cfg.aboutText}` : "",
    cfg.policyText ? `Return/Refund: ${cfg.policyText}` : "",
  ]
    .filter(Boolean)
    .join(" | ") || "Standard 3-day replacement policy.";

  const uploadsText =
    input.uploads.length > 0
      ? input.uploads.map((u) => `${u.kind}: ${u.file_name} (${u.storage_path})`).join("; ")
      : "No files uploaded yet.";

  const replacements: Record<string, string> = {
    "{{order_code}}": input.orderCode,
    "{{business_name}}": input.businessName,
    "{{tagline}}": cfg.tagline || "",
    "{{business_type}}": input.businessType || cfg.businessType || "online shop",
    "{{template_name}}": input.templateName,
    "{{template_snippet}}": input.templateSnippet || "",
    "{{brand_colors}}": brandColors,
    "{{fonts}}": fonts,
    "{{logo_url}}": logoInfo,
    "{{hero}}": hero,
    "{{home_sections}}": homeSections,
    "{{pages}}": pages,
    "{{categories}}": categories,
    "{{sample_products}}": sampleProducts,
    "{{features_list}}": featuresList || "- Standard storefront essentials",
    "{{feature_snippets}}": featureSnippets || "",
    "{{payment_methods_for_site}}":
      input.paymentMethodsForSite.length > 0
        ? input.paymentMethodsForSite.join(", ")
        : "Cash on Delivery, bKash/Nagad manual TrxID",
    "{{delivery_zones}}": cfg.deliveryAreas || "Inside Dhaka & Outside Dhaka (editable in seller admin)",
    "{{contact_info}}": [
      `Owner: ${input.customerName}`,
      `Phone: ${input.phone}`,
      `WhatsApp: ${input.whatsapp || input.phone}`,
      input.email ? `Email: ${input.email}` : "",
      `District: ${input.district}`,
      cfg.address ? `Address: ${cfg.address}` : "",
    ]
      .filter(Boolean)
      .join(", "),
    "{{social_links}}": cfg.facebookUrl || "Facebook page TBD",
    "{{languages}}": languages,
    "{{domain}}": domain,
    "{{policies}}": policies,
    "{{customer_notes}}": input.customerNotes?.trim() || "None",
    "{{uploads}}": uploadsText,
  };

  let output = master;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.split(token).join(value);
  }
  return output;
}

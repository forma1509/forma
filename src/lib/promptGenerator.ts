import type { CustomizerState } from "@/customizer/types";

export const DEFAULT_MASTER_BUILD_PROMPT = `You are a senior full-stack web developer. Build a complete, production-ready e-commerce website for a Bangladeshi small business.
ORDER CODE: {{order_code}} | RECEIPT: {{receipt_number}}

=== A. CLIENT & BUSINESS IDENTITY ===
Business Name: {{business_name}}
Tagline: "{{tagline}}"
Business Category / Niche: {{business_type}}
Owner & Contact: {{contact_info}}
Preferred Contact Time: {{preferred_contact_time}}
Social Links: {{social_links}}

=== B. PACKAGE, DOMAIN & COMMERCIAL SCOPE ===
Package Selected: {{package_summary}}
Domain Requirements: {{domain}}
Coupon / Discount Applied: {{coupon_summary}}
Order Financials: {{pricing_receipt}}
Order Payment & Verification: {{payment_status_info}}

=== C. VISUAL DESIGN & BRAND SYSTEM ===
Base Template: "{{template_name}}"
Template Architecture Notes: {{template_snippet}}
Brand Colors: {{brand_colors}}
Typography / Font Pairing: {{fonts}}
Logo Specification: {{logo_url}}
Hero Configuration: {{hero}}
Home Page Section Order: {{home_sections}}

=== D. PAGES, NAVIGATION & POLICIES ===
Pages to Build: {{pages}}
About & Policies: {{policies}}

=== E. CATALOGUE & SAMPLE PRODUCTS ===
Product Categories & Scale: {{categories}}
Customer Sample Products: {{sample_products}}

=== F. ALL SELECTED CATALOG FEATURES ({{feature_count}} features) ===
{{features_list}}

Technical Implementation Directives per Feature:
{{feature_snippets}}

=== G. CUSTOMER'S OWN CUSTOM REQUESTED FEATURES ===
{{custom_features}}

=== H. CHECKOUT, PAYMENTS, DELIVERY & LANGUAGES ===
Checkout Payment Methods for Buyer Site: {{payment_methods_for_site}}
Delivery Charges & Zones: {{delivery_zones}}
Storefront Languages: {{languages}}

=== I. CLIENT NOTES & UPLOADED ASSETS ===
Customer Extra Notes: {{customer_notes}}
Uploaded Storage Assets: {{uploads}}

=== J. ENGINEERING ACCEPTANCE CRITERIA ===
1. Mobile-first responsive perfection down to 360px width (min 44px tap targets, zero horizontal overflow).
2. Sub-2s load performance, crisp ৳ BDT currency formatting, clean SEO metadata + sitemap.xml + robots.txt.
3. Complete seller Admin Panel to manage products, categories, stock, orders, courier dispatch, delivery zones, coupons, and bKash/Nagad numbers.
4. Printable customer invoice/receipt + order tracking page + automated email/SMS hooks + Bengali owner handover guide.`;

export interface PromptBuildInput {
  masterTemplate?: string | null;
  orderCode: string;
  receiptNumber?: string | null;
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string | null;
  district: string;
  preferredContactTime?: string | null;
  businessName: string;
  businessType: string;
  templateName: string;
  templateSnippet: string;
  packageName?: string | null;
  packagePrice?: number;
  afterServiceMonths?: number;
  includesDomain?: boolean;
  domainFee?: number;
  couponCode?: string | null;
  discountTotal?: number;
  totalAmount?: number;
  advanceAmount?: number;
  paymentStatus?: string;
  paymentMethodName?: string | null;
  trxid?: string | null;
  senderNumber?: string | null;
  config: Partial<CustomizerState>;
  features: Array<{
    name_en: string;
    slug: string;
    prompt_snippet: string;
  }>;
  customFeatures?: Array<{
    title: string;
    description?: string;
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
 * Server-only A-to-Z AI build prompt generator.
 * Compiles every single client selection into an actionable developer prompt.
 */
export function buildOrderPrompt(input: PromptBuildInput): string {
  const master = input.masterTemplate?.trim() || DEFAULT_MASTER_BUILD_PROMPT;
  const cfg = input.config;

  const brandColors = `Primary ${cfg.primaryColor || "#121829"}, Accent ${cfg.accentColor || "#E8590C"}`;
  const fonts = cfg.fontPair || "modern-bangla (Manrope + Hind Siliguri)";
  const logoInfo =
    cfg.logoMode === "design_for_me"
      ? "Customer requested Forma to design a custom brand logo."
      : cfg.logoStoragePath
        ? `Uploaded logo asset: ${cfg.logoStoragePath}`
        : cfg.logoUrl || "Use clean typography wordmark matching brand colors.";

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
      : "hero -> featured -> categories -> offers -> reviews -> about -> faq";

  const pages =
    cfg.includedPages && cfg.includedPages.length > 0
      ? cfg.includedPages.join(", ")
      : "home, shop, category, product, cart, checkout, success, track, about, contact, policies";

  const categories =
    cfg.categories && cfg.categories.length > 0
      ? `${cfg.categories.join(", ")} (Category count: ${cfg.categoryCount || cfg.categories.length}, Approx products: ${cfg.approxProductCount || "10-30"})`
      : `Approx ${cfg.categoryCount || 4} categories, ${cfg.approxProductCount || "10-30"} products`;

  const sampleProducts = cfg.productsLaterOnWhatsapp
    ? "Customer will share full product photos and prices on WhatsApp after kickoff."
    : cfg.sampleProducts && cfg.sampleProducts.length > 0
      ? cfg.sampleProducts
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.name} — ৳${p.price}${p.storagePath ? ` (image: ${p.storagePath})` : ""}`
          )
          .join("\n")
      : "Seed clean category-appropriate sample items until seller uploads live inventory.";

  const featuresList =
    input.features.length > 0
      ? input.features.map((f, idx) => `${idx + 1}. ${f.name_en} [${f.slug}]`).join("\n")
      : "1. Standard storefront essentials";

  const featureSnippets =
    input.features
      .filter((f) => f.prompt_snippet?.trim())
      .map((f) => `- [${f.name_en}]: ${f.prompt_snippet.trim()}`)
      .join("\n") || "- Implement standard clean e-commerce behaviors.";

  const customFeaturesText =
    input.customFeatures && input.customFeatures.length > 0
      ? input.customFeatures
          .map(
            (cf, idx) =>
              `${idx + 1}. ${cf.title}${cf.description?.trim() ? ` — ${cf.description.trim()}` : ""}`
          )
          .join("\n")
      : "None specified.";

  const hasBilingual = input.features.some((f) => f.slug === "bilingual-switch");
  const languages = hasBilingual
    ? "English (default) + Bangla switchable across all UI & checkout"
    : "English & Bangla store UI";

  const domain =
    input.domainChoice === "has_domain"
      ? `Customer owns existing domain: ${input.domainName || "TBD"} (DNS connection required)`
      : `Customer requested domain registration (Fee: ${input.includesDomain ? "Included in package" : `৳${input.domainFee ?? 1000}`}); Preferred choices: ${(input.domainSuggestions ?? []).filter(Boolean).join(", ") || "suggest based on business name"}`;

  const packageSummary = [
    input.packageName ? `${input.packageName}` : "Custom Package",
    typeof input.packagePrice === "number" ? `(Base ৳${input.packagePrice})` : "",
    input.includesDomain ? "Domain Included" : "Domain Add-on Separate",
    input.afterServiceMonths && input.afterServiceMonths > 0
      ? `After-Sales Service: ${input.afterServiceMonths} months`
      : "Standard Handover Support",
  ]
    .filter(Boolean)
    .join(" | ");

  const couponSummary = input.couponCode
    ? `${input.couponCode} (-৳${input.discountTotal ?? 0})`
    : "No coupon applied";

  const pricingReceipt =
    typeof input.totalAmount === "number"
      ? `Total ৳${input.totalAmount} | Advance Paid/Due ৳${input.advanceAmount ?? 0} | Balance ৳${Math.max(0, input.totalAmount - (input.advanceAmount ?? 0))}`
      : "Per order summary";

  const paymentStatusInfo = [
    `Status: ${input.paymentStatus || "submitted"}`,
    input.paymentMethodName ? `Method: ${input.paymentMethodName}` : "",
    input.trxid ? `TrxID: ${input.trxid}` : "",
    input.senderNumber ? `Sender: ${input.senderNumber}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const policies =
    [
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
    "{{receipt_number}}": input.receiptNumber || input.orderCode.replace(/^FM-/, "RCP-"),
    "{{business_name}}": input.businessName,
    "{{tagline}}": cfg.tagline || "",
    "{{business_type}}": input.businessType || cfg.businessType || "online shop",
    "{{preferred_contact_time}}": input.preferredContactTime || "Anytime",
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
    "{{feature_count}}": String(input.features.length),
    "{{features_list}}": featuresList,
    "{{feature_snippets}}": featureSnippets,
    "{{custom_features}}": customFeaturesText,
    "{{package_summary}}": packageSummary,
    "{{coupon_summary}}": couponSummary,
    "{{pricing_receipt}}": pricingReceipt,
    "{{payment_status_info}}": paymentStatusInfo,
    "{{payment_methods_for_site}}":
      input.paymentMethodsForSite.length > 0
        ? input.paymentMethodsForSite.join(", ")
        : "Cash on Delivery, bKash/Nagad TrxID, Automated Receipt",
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

  // If Admin saved an older master template without new V2 tokens, append complete A-Z V2 appendix
  if (!master.includes("{{package_summary}}") || !master.includes("{{custom_features}}")) {
    output += `\n\n=== A–Z V2 SPECIFICATION APPENDIX ===\nPackage: ${packageSummary}\nReceipt: ${replacements["{{receipt_number}}"]}\nPricing: ${pricingReceipt}\nCoupon: ${couponSummary}\nPayment: ${paymentStatusInfo}\nCustomer Requested Custom Features:\n${customFeaturesText}`;
  }

  return output;
}

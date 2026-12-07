import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface TemplateConfig {
  primaryColor: string;
  accentColor: string;
  fontPair: string;
  heroTitle: string;
  heroSubtitle: string;
  homeSections: string[];
  shopName?: string;
  tagline?: string;
  logoUrl?: string;
  heroPreset?: "solid" | "gradient-warm" | "editorial-split" | "custom-upload";
  heroImageUrl?: string;
  categories?: string[];
  aboutText?: string;
  policyText?: string;
  includedPages?: string[];
}

export interface PublicTemplate {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  shop_type: string;
  style_tags: string[];
  thumbnail: string;
  default_config: TemplateConfig;
  included_pages: string[];
  base_price: number;
  is_featured: boolean;
  is_new: boolean;
  sort_order: number;
}

export interface PublicFeature {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  group_key: string;
  icon: string;
  addon_price: number;
  is_popular: boolean;
  sort_order: number;
}

export interface PublicPackage {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  price: number;
  delivery_days: number;
  is_highlighted: boolean;
  sort_order: number;
  featureIds: string[];
}

export interface PublicFaq {
  id: string;
  question_bn: string;
  question_en: string;
  answer_bn: string;
  answer_en: string;
  sort_order: number;
}

export interface PublicReview {
  id: string;
  name: string;
  business: string;
  photo_url: string | null;
  site_url: string | null;
  rating: number;
  body_bn: string;
  body_en: string;
}

export interface PublicPageDoc {
  slug: string;
  title_bn: string;
  title_en: string;
  body_bn: string;
  body_en: string;
}

export interface PublicPaymentMethod {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  account_number: string;
  account_type: string;
  instructions_bn: string;
  instructions_en: string;
  require_trxid: boolean;
  require_screenshot: boolean;
  sort_order: number;
}

const DEFAULT_PAGES_LIST = [
  "home",
  "shop",
  "category",
  "product",
  "cart",
  "checkout",
  "success",
  "track",
  "about",
  "contact",
  "policies",
];

export const FALLBACK_TEMPLATES: PublicTemplate[] = [
  {
    id: "tpl-fashion",
    slug: "fashion-clothing",
    name_bn: "বুটিক ও ক্লথিং স্টোর",
    name_en: "Fashion & Clothing",
    description_bn: "শাড়ি, পাঞ্জাবি, কুর্তি ও ফ্যাশন ব্র্যান্ডের জন্য এডিটোরিয়াল লুকের স্টোর।",
    description_en: "Editorial lookbook store tailored for sarees, panjabis, modest wear, and apparel brands.",
    shop_type: "fashion",
    style_tags: ["editorial", "clean", "lookbook"],
    thumbnail: "",
    default_config: {
      primaryColor: "#121829",
      accentColor: "#E8590C",
      fontPair: "modern-bangla",
      heroTitle: "ঈদ ও প্রতিদিনের স্টাইলিশ কালেকশন",
      heroSubtitle: "হাতে বাছাই করা কাপড়, সারা দেশে দ্রুত হোম ডেলিভারি।",
      homeSections: ["hero", "categories", "featured", "offers", "reviews", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2999,
    is_featured: true,
    is_new: false,
    sort_order: 1,
  },
  {
    id: "tpl-cosmetics",
    slug: "cosmetics-beauty",
    name_bn: "স্কিনকেয়ার ও বিউটি শপ",
    name_en: "Cosmetics & Beauty",
    description_bn: "স্কিনকেয়ার, কসমেটিক্স ও অর্গানিক বিউটি প্রোডাক্টের জন্য স্নিগ্ধ ডিজাইন।",
    description_en: "Clean, high-trust storefront for skincare, makeup, and organic beauty brands.",
    shop_type: "cosmetics",
    style_tags: ["soft", "minimal", "trusted"],
    thumbnail: "",
    default_config: {
      primaryColor: "#831843",
      accentColor: "#E8590C",
      fontPair: "classic-bangla",
      heroTitle: "অথেনটিক স্কিনকেয়ার, সরাসরি আপনার হাতে",
      heroSubtitle: "১০০% অরিজিনাল প্রোডাক্ট ও সহজ রিটার্ন সুবিধা।",
      homeSections: ["hero", "categories", "featured", "reviews", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2999,
    is_featured: true,
    is_new: true,
    sort_order: 2,
  },
  {
    id: "tpl-food",
    slug: "homemade-food",
    name_bn: "ঘরোয়া খাবার ও বেকারি",
    name_en: "Home-made Food & Bakery",
    description_bn: "হোমমেড কেক, আচার, ফ্রোজেন ফুড ও ক্যাটারিংয়ের জন্য উষ্ণ ডিজাইন।",
    description_en: "Warm, appetizing storefront for home kitchens, bakeries, pickles, and meal boxes.",
    shop_type: "food",
    style_tags: ["warm", "appetizing", "local"],
    thumbnail: "",
    default_config: {
      primaryColor: "#92400E",
      accentColor: "#E8590C",
      fontPair: "warm-bangla",
      heroTitle: "ঘরের স্বাদে তাজা কেক ও খাবার",
      heroSubtitle: "অর্ডার করলেই ফ্রেশ তৈরি করে পৌঁছে দেওয়া হয়।",
      homeSections: ["hero", "featured", "categories", "offers", "reviews", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2499,
    is_featured: true,
    is_new: false,
    sort_order: 3,
  },
  {
    id: "tpl-gadgets",
    slug: "gadgets-electronics",
    name_bn: "গ্যাজেট ও টেক শপ",
    name_en: "Gadgets & Electronics",
    description_bn: "স্মার্টওয়াচ, ইয়ারবাড, মোবাইল অ্যাক্সেসরিজের জন্য আধুনিক টেক স্টোর।",
    description_en: "Sharp specification-first storefront for earbuds, smartwatches, and mobile accessories.",
    shop_type: "gadgets",
    style_tags: ["tech", "bold", "spec-ready"],
    thumbnail: "",
    default_config: {
      primaryColor: "#0F172A",
      accentColor: "#E8590C",
      fontPair: "tech-clean",
      heroTitle: "স্মার্ট গ্যাজেট ও অফিশিয়াল ওয়ারেন্টি",
      heroSubtitle: "সেরা দামে আসল অ্যাক্সেসরিজ ও ক্যাশ অন ডেলিভারি।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3499,
    is_featured: false,
    is_new: true,
    sort_order: 4,
  },
  {
    id: "tpl-jewellery",
    slug: "jewellery-accessories",
    name_bn: "জুয়েলারি ও অ্যাক্সেসরিজ",
    name_en: "Jewellery & Accessories",
    description_bn: "অ্যান্টিক গহনা, চুড়ি, ঘড়ি ও ব্যাগের জন্য এলিগ্যান্ট শোরুম লেআউট।",
    description_en: "Refined boutique showcase for jewellery, watches, bags, and accessories.",
    shop_type: "jewellery",
    style_tags: ["elegant", "luxury", "refined"],
    thumbnail: "",
    default_config: {
      primaryColor: "#78350F",
      accentColor: "#D97706",
      fontPair: "editorial-serif",
      heroTitle: "হাতে গড়া গহনার অনন্য সংগ্রহ",
      heroSubtitle: "প্রতিটি অনুষ্ঠানের জন্য যত্নে তৈরি ডিজাইন।",
      homeSections: ["hero", "featured", "categories", "about", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2999,
    is_featured: false,
    is_new: false,
    sort_order: 5,
  },
  {
    id: "tpl-kids",
    slug: "kids-baby",
    name_bn: "কিডস ও বেবি শপ",
    name_en: "Kids & Baby",
    description_bn: "শিশুদের পোশাক, খেলনা ও বেবি কেয়ার পণ্যের জন্য প্রাণবন্ত ও নিরাপদ স্টোর।",
    description_en: "Playful yet organized store for kids clothing, educational toys, and baby essentials.",
    shop_type: "kids",
    style_tags: ["friendly", "bright", "organized"],
    thumbnail: "",
    default_config: {
      primaryColor: "#0369A1",
      accentColor: "#E8590C",
      fontPair: "friendly-round",
      heroTitle: "সোনামণিদের জন্য নিরাপদ ও আরামদায়ক পণ্য",
      heroSubtitle: "বয়স অনুযায়ী ক্যাটাগরি ও সহজ সাইজ গাইড।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2499,
    is_featured: false,
    is_new: false,
    sort_order: 6,
  },
  {
    id: "tpl-grocery",
    slug: "grocery-daily",
    name_bn: "গ্রোসারি ও অর্গানিক ফুড",
    name_en: "Grocery & Daily Needs",
    description_bn: "মধু, ঘি, মসলা, চাল ও নিত্যপণ্যের দ্রুত অর্ডার করার স্টোর।",
    description_en: "Fast-add catalog store for organic honey, ghee, spices, and everyday groceries.",
    shop_type: "grocery",
    style_tags: ["fast-add", "catalog", "practical"],
    thumbnail: "",
    default_config: {
      primaryColor: "#15803D",
      accentColor: "#E8590C",
      fontPair: "modern-bangla",
      heroTitle: "খাঁটি ঘি, মধু ও নিত্যপ্রয়োজনীয় পণ্য",
      heroSubtitle: "এক ক্লিকে কার্টে যোগ করুন, ঘরে বসে ডেলিভারি পান।",
      homeSections: ["hero", "categories", "featured", "offers", "faq", "about"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2499,
    is_featured: false,
    is_new: false,
    sort_order: 7,
  },
  {
    id: "tpl-gifts",
    slug: "gift-handicraft",
    name_bn: "গিফট বক্স ও হস্তশিল্প",
    name_en: "Gift & Handicraft",
    description_bn: "কাস্টম গিফট হ্যাম্পার, ক্রাফট ও দেশীয় হস্তশিল্পের গল্পসমৃদ্ধ স্টোর।",
    description_en: "Story-driven storefront for custom gift hampers, crafts, and handmade decor.",
    shop_type: "gifts",
    style_tags: ["craft", "story", "custom-gift"],
    thumbnail: "",
    default_config: {
      primaryColor: "#9A3412",
      accentColor: "#E8590C",
      fontPair: "warm-bangla",
      heroTitle: "প্রিয়জনের জন্য কাস্টম গিফট ও ক্রাফট",
      heroSubtitle: "আপনার বার্তাসহ সুন্দর প্যাকিংয়ে ডেলিভারি।",
      homeSections: ["hero", "featured", "categories", "about", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 2999,
    is_featured: false,
    is_new: true,
    sort_order: 8,
  },
];

export const FALLBACK_FEATURES: PublicFeature[] = [
  { id: "ft-1", slug: "product-catalogue", name_bn: "ক্যাটাগরি ও সার্চসহ পণ্য ক্যাটালগ", name_en: "Product catalogue with categories and search", description_bn: "ক্রেতারা সহজে ক্যাটাগরি ও সার্চ দিয়ে পণ্য খুঁজে পাবেন।", description_en: "Customers browse products by category and instant search.", group_key: "selling", icon: "grid", addon_price: 0, is_popular: false, sort_order: 1 },
  { id: "ft-2", slug: "cart-checkout", name_bn: "কার্ট ও চেকআউট সিস্টেম", name_en: "Cart and checkout", description_bn: "একাধিক পণ্য কার্টে যোগ করে একসাথে অর্ডার করার সুবিধা।", description_en: "Persistent shopping cart and mobile-friendly single-page checkout.", group_key: "selling", icon: "shopping-bag", addon_price: 0, is_popular: false, sort_order: 2 },
  { id: "ft-3", slug: "product-variants", name_bn: "সাইজ, রঙ ও স্টক কাউন্ট", name_en: "Product variants and stock count", description_bn: "প্রতিটি পণ্যের সাইজ, রঙ ও স্টক সংখ্যা দেখানো ও নিয়ন্ত্রণ করা।", description_en: "Support size/color options with per-variant stock tracking.", group_key: "selling", icon: "layers", addon_price: 500, is_popular: true, sort_order: 3 },
  { id: "ft-4", slug: "discount-coupons", name_bn: "ডিসকাউন্ট কুপন ও অফার প্রাইস", name_en: "Discount coupons and offer prices", description_bn: "কুপন কোড ও সীমিত সময়ের অফার প্রাইস চালানোর সুবিধা।", description_en: "Promo codes and strikethrough sale pricing.", group_key: "selling", icon: "tag", addon_price: 500, is_popular: false, sort_order: 4 },
  { id: "ft-5", slug: "cash-on-delivery", name_bn: "ক্যাশ অন ডেলিভারি", name_en: "Cash on delivery", description_bn: "পণ্য হাতে পেয়ে টাকা পরিশোধের অপশন।", description_en: "Allow customers to pay in cash upon delivery.", group_key: "payment", icon: "banknote", addon_price: 0, is_popular: false, sort_order: 5 },
  { id: "ft-6", slug: "manual-mfs-payment", name_bn: "বিকাশ / নগদ / রকেট ম্যানুয়াল পেমেন্ট", name_en: "bKash / Nagad / Rocket manual payment", description_bn: "পেমেন্ট নম্বর ও ট্রানজেকশন আইডি (TrxID) সংগ্রহের সুবিধা।", description_en: "Show seller MFS numbers and collect sender number + TrxID.", group_key: "payment", icon: "smartphone", addon_price: 0, is_popular: true, sort_order: 6 },
  { id: "ft-7", slug: "online-payment-gateway", name_bn: "অনলাইন পেমেন্ট গেটওয়ে (SSLCommerz / bKash)", name_en: "Online payment gateway (SSLCommerz / bKash merchant)", description_bn: "স্বয়ংক্রিয় কার্ড ও মার্চেন্ট বিকাশ পেমেন্ট (সেলারের মার্চেন্ট অ্যাকাউন্ট লাগবে)।", description_en: "Automated card & merchant wallet checkout (requires seller merchant account).", group_key: "payment", icon: "credit-card", addon_price: 1500, is_popular: false, sort_order: 7 },
  { id: "ft-8", slug: "delivery-zones", name_bn: "এলাকাভিত্তিক ডেলিভারি চার্জ", name_en: "Delivery charge by zone (inside / outside Dhaka)", description_bn: "ঢাকার ভেতরে ও বাইরে আলাদা ডেলিভারি চার্জ সেট করা।", description_en: "Automatic delivery fee calculation for Inside vs Outside Dhaka.", group_key: "delivery", icon: "truck", addon_price: 0, is_popular: false, sort_order: 8 },
  { id: "ft-9", slug: "courier-integration", name_bn: "কুরিয়ার ইন্টিগ্রেশন (Steadfast / Pathao / RedX)", name_en: "Courier integration (Steadfast, Pathao, RedX)", description_bn: "অ্যাডমিন থেকে এক ক্লিকে কুরিয়ারে পার্সেল বুকিং ও ট্র্যাকিং।", description_en: "Send confirmed orders to Steadfast, Pathao, or RedX from the shop dashboard.", group_key: "delivery", icon: "package", addon_price: 1500, is_popular: false, sort_order: 9 },
  { id: "ft-10", slug: "seller-order-dashboard", name_bn: "সেলার অর্ডার ম্যানেজমেন্ট ড্যাশবোর্ড", name_en: "Order management dashboard for the seller", description_bn: "অর্ডার, পণ্য, দাম ও ডেলিভারি চার্জ পরিচালনার অ্যাডমিন প্যানেল।", description_en: "Full admin dashboard for the shop owner to manage products and orders.", group_key: "orders", icon: "layout-dashboard", addon_price: 0, is_popular: false, sort_order: 10 },
  { id: "ft-11", slug: "sms-confirmation", name_bn: "এসএমএসের মাধ্যমে অর্ডার কনফার্মেশন", name_en: "Order confirmation by SMS", description_bn: "অর্ডার করলেই ক্রেতার ফোনে স্বয়ংক্রিয় SMS যাবে।", description_en: "Send automated Bangla/English SMS confirmation on order creation.", group_key: "orders", icon: "message-square", addon_price: 800, is_popular: false, sort_order: 11 },
  { id: "ft-12", slug: "order-tracking-page", name_bn: "ক্রেতার জন্য অর্ডার ট্র্যাকিং পেজ", name_en: "Customer order tracking page", description_bn: "অর্ডার কোড ও ফোন নম্বর দিয়ে ক্রেতা নিজেই স্ট্যাটাস দেখবেন।", description_en: "Public order status lookup using order code and phone number.", group_key: "orders", icon: "search", addon_price: 0, is_popular: false, sort_order: 12 },
  { id: "ft-13", slug: "chat-buttons", name_bn: "হোয়াটসঅ্যাপ ও মেসেঞ্জার চ্যাট বাটন", name_en: "WhatsApp and Messenger chat buttons", description_bn: "প্রতিটি পেজে ভাসমান WhatsApp ও Messenger বাটন।", description_en: "Floating quick-chat buttons linked to seller WhatsApp & Messenger.", group_key: "contact", icon: "message-circle", addon_price: 0, is_popular: false, sort_order: 13 },
  { id: "ft-14", slug: "contact-map", name_bn: "কন্টাক্ট ফর্ম ও গুগল ম্যাপ", name_en: "Contact form and Google Map", description_bn: "ক্রেতাদের মেসেজ পাঠানোর ফর্ম ও দোকানের লোকেশন ম্যাপ।", description_en: "Contact inquiry form plus embedded Google Map location.", group_key: "contact", icon: "map-pin", addon_price: 0, is_popular: false, sort_order: 14 },
  { id: "ft-15", slug: "facebook-pixel-capi", name_bn: "ফেসবুক পিক্সেল ও কনভার্সন এপিআই", name_en: "Facebook Pixel and Conversions API", description_bn: "অ্যাড পারফরম্যান্স মাপার জন্য Pixel ও সার্ভার-সাইড CAPI।", description_en: "Meta Pixel + deduplicated server Conversions API tracking.", group_key: "marketing", icon: "activity", addon_price: 800, is_popular: true, sort_order: 15 },
  { id: "ft-16", slug: "seo-setup", name_bn: "বেসিক এসইও সেটআপ", name_en: "SEO setup (titles, sitemap, Google Search Console)", description_bn: "গুগলে র‍্যাংক করার জন্য মেটা টাইটেল, সাইটম্যাপ ও স্কিমা।", description_en: "Per-page SEO metadata, sitemap.xml, robots.txt, and JSON-LD.", group_key: "marketing", icon: "globe", addon_price: 0, is_popular: false, sort_order: 16 },
  { id: "ft-17", slug: "product-reviews", name_bn: "পণ্যে ক্রেতার রিভিউ ও রেটিং", name_en: "Customer reviews on products", description_bn: "ক্রেতাদের ছবি ও রিভিউ পণ্যের পেজে দেখানো।", description_en: "Verified buyer ratings and reviews on product detail pages.", group_key: "marketing", icon: "star", addon_price: 500, is_popular: false, sort_order: 17 },
  { id: "ft-18", slug: "blog-module", name_bn: "ব্লগ ও টিপস সেকশন", name_en: "Blog", description_bn: "পণ্যের ব্যবহার ও গাইড নিয়ে আর্টিকেল প্রকাশের সুবিধা।", description_en: "Simple blog section for guides, lookbooks, and SEO articles.", group_key: "marketing", icon: "file-text", addon_price: 700, is_popular: false, sort_order: 18 },
  { id: "ft-19", slug: "bilingual-switch", name_bn: "বাংলা + ইংরেজি ভাষা সুইচ", name_en: "Bangla + English language switch", description_bn: "ক্রেতারা এক ক্লিকে বাংলা ও ইংরেজি ভাষায় সাইট দেখতে পারবেন।", description_en: "Full bilingual Bangla & English UI switch remembered across visits.", group_key: "extras", icon: "languages", addon_price: 600, is_popular: false, sort_order: 19 },
  { id: "ft-20", slug: "logo-design", name_bn: "লোগো ডিজাইন সার্ভিস", name_en: "Logo design", description_bn: "আপনার দোকানের জন্য নতুন প্রফেশনাল লোগো তৈরি।", description_en: "Custom logo mark and wordmark designed for your store.", group_key: "extras", icon: "sparkles", addon_price: 500, is_popular: false, sort_order: 20 },
  { id: "ft-21", slug: "domain-hosting", name_bn: "ডোমেইন (.com/.com.bd) ও ১ বছরের হোস্টিং", name_en: "Domain registration (.com / .com.bd) and 1-year hosting", description_bn: "নিজস্ব ডোমেইন রেজিস্ট্রেশন ও ১ বছরের ফাস্ট হোস্টিং সেটআপ।", description_en: "Custom domain registration and 1-year managed hosting setup.", group_key: "extras", icon: "server", addon_price: 2000, is_popular: true, sort_order: 21 },
  { id: "ft-22", slug: "product-upload-service", name_bn: "পণ্য আপলোড সার্ভিস (৩০টি পর্যন্ত)", name_en: "Product upload service (up to 30 products)", description_bn: "আপনার পাঠানো ছবি ও দাম আমরাই সাইটে আপলোড করে দেব।", description_en: "Forma uploads and formats up to 30 initial products for you.", group_key: "extras", icon: "upload", addon_price: 600, is_popular: false, sort_order: 22 },
];

export const FALLBACK_PACKAGES: PublicPackage[] = [
  {
    id: "pkg-starter",
    slug: "starter",
    name_bn: "স্টার্টার প্যাকেজ",
    name_en: "Starter",
    description_bn: "নতুন অনলাইন ব্যবসার দ্রুত শুরু করার জন্য সব মৌলিক সুবিধা।",
    description_en: "Everything a new online seller needs to launch fast and take direct orders.",
    price: 2999,
    delivery_days: 4,
    is_highlighted: false,
    sort_order: 1,
    featureIds: ["ft-1", "ft-2", "ft-5", "ft-6", "ft-8", "ft-10", "ft-12", "ft-13", "ft-14", "ft-16"],
  },
  {
    id: "pkg-business",
    slug: "business",
    name_bn: "বিজনেস প্যাকেজ",
    name_en: "Business",
    description_bn: "নিয়মিত ফেসবুক অ্যাড ও গ্রোথের জন্য সবচেয়ে জনপ্রিয় প্যাকেজ।",
    description_en: "Our most popular package for growing sellers running Facebook ads.",
    price: 4999,
    delivery_days: 5,
    is_highlighted: true,
    sort_order: 2,
    featureIds: [
      "ft-1", "ft-2", "ft-3", "ft-4", "ft-5", "ft-6", "ft-8", "ft-10",
      "ft-12", "ft-13", "ft-14", "ft-15", "ft-16", "ft-17", "ft-19",
    ],
  },
  {
    id: "pkg-pro",
    slug: "pro",
    name_bn: "প্রো প্যাকেজ",
    name_en: "Pro",
    description_bn: "ডোমেইন, হোস্টিং, কুরিয়ার ও প্রোডাক্ট আপলোডসহ সম্পূর্ণ সলিউশন।",
    description_en: "Complete turnkey launch with domain, hosting, courier sync, and product setup.",
    price: 8499,
    delivery_days: 7,
    is_highlighted: false,
    sort_order: 3,
    featureIds: [
      "ft-1", "ft-2", "ft-3", "ft-4", "ft-5", "ft-6", "ft-8", "ft-9",
      "ft-10", "ft-11", "ft-12", "ft-13", "ft-14", "ft-15", "ft-16",
      "ft-17", "ft-18", "ft-19", "ft-21", "ft-22",
    ],
  },
];

export const FALLBACK_FAQS: PublicFaq[] = [
  {
    id: "faq-1",
    question_bn: "ওয়েবসাইট তৈরি করতে কি আমার টেকনিক্যাল জ্ঞান লাগবে?",
    question_en: "Do I need any technical knowledge?",
    answer_bn: "একদমই না। আপনি শুধু আপনার পছন্দের টেমপ্লেট, দোকানের নাম ও রঙ বেছে অর্ডার করবেন — বাকি সম্পূর্ণ টেকনিক্যাল কাজ ও সেটআপ আমরাই করে দেব।",
    answer_en: "Not at all. You just pick a template, customize your shop name and colors, and place an order — our team handles all technical setup.",
    sort_order: 1,
  },
  {
    id: "faq-2",
    question_bn: "ওয়েবসাইট পেতে কত দিন সময় লাগে?",
    question_en: "How long does delivery take?",
    answer_bn: "প্যাকেজ ও ফিচার অনুযায়ী সাধারণত ৩ থেকে ৭ কর্মদিবসের মধ্যে আপনার লাইভ ওয়েবসাইট বুঝিয়ে দেওয়া হয়।",
    answer_en: "Depending on your package and add-ons, your website is typically delivered within 3 to 7 business days.",
    sort_order: 2,
  },
  {
    id: "faq-3",
    question_bn: "পেমেন্ট কীভাবে করতে হবে?",
    question_en: "How does payment work?",
    answer_bn: "অর্ডার নিশ্চিত করতে বিকাশ, নগদ বা রকেটের মাধ্যমে নির্ধারিত অগ্রিম অংশ পরিশোধ করতে হয়; বাকি টাকা ওয়েবসাইট বুঝে নেওয়ার পর দেবেন।",
    answer_en: "You pay the advance percentage via bKash, Nagad, or Rocket when ordering, and pay the remaining balance upon delivery.",
    sort_order: 3,
  },
  {
    id: "faq-4",
    question_bn: "পরে কি আমি নিজে পণ্য ও অর্ডার পরিচালনা করতে পারব?",
    question_en: "Can I manage products and orders myself afterward?",
    answer_bn: "হ্যাঁ! প্রতিটি ওয়েবসাইটের সাথে একটি সহজ বাংলা-বান্ধব অ্যাডমিন ড্যাশবোর্ড থাকবে যেখান থেকে মোবাইল দিয়েই পণ্য যোগ, দাম বদল ও অর্ডার দেখতে পারবেন।",
    answer_en: "Yes. Every website includes an easy mobile-friendly admin dashboard where you can add products, update prices, and manage orders.",
    sort_order: 4,
  },
  {
    id: "faq-5",
    question_bn: "আমার নিজস্ব ডোমেইন (.com বা .com.bd) না থাকলে কী হবে?",
    question_en: "What if I do not own a domain yet?",
    answer_bn: "অর্ডার করার সময় \"আমার ডোমেইন লাগবে\" অপশন বেছে ২–৩টি পছন্দের নাম দিন। আমরা ডোমেইন ও হোস্টিং সেটআপে সাহায্য করব।",
    answer_en: "Select \"I need a domain\" during checkout and share 2–3 preferred names. We will help register and connect it.",
    sort_order: 5,
  },
];

export const FALLBACK_PAGES: Record<string, PublicPageDoc> = {
  about: {
    slug: "about",
    title_bn: "আমাদের সম্পর্কে",
    title_en: "About Forma",
    body_bn: "Forma বাংলাদেশের ছোট ও মাঝারি অনলাইন উদ্যোক্তাদের জন্য তৈরি একটি ওয়েবসাইট বিল্ডিং সার্ভিস। ফেসবুক পেজ ও ইনবক্সের পাশাপাশি আপনার নিজের ব্র্যান্ডেড ওয়েবসাইট থাকলে ক্রেতার আস্থা বাড়ে এবং অর্ডার নেওয়া সহজ হয়।",
    body_en: "Forma helps Bangladeshi online sellers move from manual inbox ordering to their own fast, mobile-first e-commerce website. Design yours, and our team builds and hands it over ready to sell.",
  },
  contact: {
    slug: "contact",
    title_bn: "যোগাযোগ করুন",
    title_en: "Contact Us",
    body_bn: "যেকোনো প্রশ্ন, কাস্টম ফিচার বা প্যাকেজ পরামর্শের জন্য আমাদের হোয়াটসঅ্যাপ, মেসেঞ্জার বা ইমেইলে যোগাযোগ করুন।",
    body_en: "Reach out via WhatsApp, Messenger, or email for any questions about templates, pricing, or custom store requirements.",
  },
  terms: {
    slug: "terms",
    title_bn: "শর্তাবলি",
    title_en: "Terms & Conditions",
    body_bn: "অর্ডার কনফার্ম করার পর নির্ধারিত অগ্রিম পেমেন্ট যাচাই সাপেক্ষে কাজ শুরু হয়। ডেলিভারির আগে আপনাকে ডেমো রিভিউয়ের সুযোগ দেওয়া হবে এবং নির্ধারিত রিভিশন শেষে ফাইনাল হ্যান্ডওভার সম্পন্ন হবে।",
    body_en: "Work begins once your advance payment is verified. You will review the staging website before final handover and balance settlement.",
  },
  privacy: {
    slug: "privacy",
    title_bn: "গোপনীয়তা নীতি",
    title_en: "Privacy Policy",
    body_bn: "আপনার দোকানের তথ্য, লোগো, পণ্যের ছবি ও যোগাযোগের নম্বর শুধুমাত্র আপনার ওয়েবসাইট তৈরি এবং অর্ডার আপডেট দেওয়ার কাজে ব্যবহৃত হয়। কোনো তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করা হয় না।",
    body_en: "Your business details, uploaded assets, and contact information are used strictly to build your website and communicate order updates. We never sell customer data.",
  },
  refund: {
    slug: "refund",
    title_bn: "রিফান্ড নীতি",
    title_en: "Refund Policy",
    body_bn: "কাজ শুরু হওয়ার আগে অর্ডার বাতিল করলে পূর্ণ অগ্রিম ফেরত দেওয়া হয়। ডিজাইন ও ডেভেলপমেন্ট শুরু হয়ে গেলে কাজের অগ্রগতি অনুযায়ী সমন্বয় করা হয়।",
    body_en: "Orders cancelled before build kickoff are eligible for a full advance refund. Once development starts, refunds are evaluated based on completed work.",
  },
};

export async function getPublicTemplates(): Promise<PublicTemplate[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_TEMPLATES;
    const { data, error } = await supabase
      .from("public_templates")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_TEMPLATES;
    return data as PublicTemplate[];
  } catch {
    return FALLBACK_TEMPLATES;
  }
}

export async function getPublicTemplateBySlug(slug: string): Promise<PublicTemplate | null> {
  const templates = await getPublicTemplates();
  return templates.find((t) => t.slug === slug) ?? null;
}

export async function getPublicFeatures(): Promise<PublicFeature[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_FEATURES;
    const { data, error } = await supabase
      .from("public_features")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_FEATURES;
    return data as PublicFeature[];
  } catch {
    return FALLBACK_FEATURES;
  }
}

export async function getPublicPackages(): Promise<PublicPackage[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_PACKAGES;
    const [{ data: pkgs }, { data: mappings }] = await Promise.all([
      supabase.from("packages").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
      supabase.from("package_features").select("package_id, feature_id"),
    ]);
    if (!pkgs || pkgs.length === 0) return FALLBACK_PACKAGES;

    const map = new Map<string, string[]>();
    (mappings ?? []).forEach((m: { package_id: string; feature_id: string }) => {
      const list = map.get(m.package_id) ?? [];
      list.push(m.feature_id);
      map.set(m.package_id, list);
    });

    return pkgs.map((p: Omit<PublicPackage, "featureIds">) => ({
      ...p,
      featureIds: map.get(p.id) ?? [],
    }));
  } catch {
    return FALLBACK_PACKAGES;
  }
}

export async function getPublicFaqs(): Promise<PublicFaq[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_FAQS;
    const { data, error } = await supabase
      .from("faqs")
      .select("id, question_bn, question_en, answer_bn, answer_en, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_FAQS;
    return data as PublicFaq[];
  } catch {
    return FALLBACK_FAQS;
  }
}

export async function getPublishedReviews(): Promise<PublicReview[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("reviews")
      .select("id, name, business, photo_url, site_url, rating, body_bn, body_en")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as PublicReview[];
  } catch {
    return [];
  }
}

export async function getPublicPageBySlug(slug: string): Promise<PublicPageDoc | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_PAGES[slug] ?? null;
    const { data, error } = await supabase
      .from("pages")
      .select("slug, title_bn, title_en, body_bn, body_en")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) return FALLBACK_PAGES[slug] ?? null;
    return data as PublicPageDoc;
  } catch {
    return FALLBACK_PAGES[slug] ?? null;
  }
}

export const FALLBACK_PAYMENT_METHODS: PublicPaymentMethod[] = [
  {
    id: "pm-bkash",
    slug: "bkash",
    name: "bKash",
    logo_url: null,
    account_number: "01700-000000",
    account_type: "Personal",
    instructions_bn:
      'বিকাশ অ্যাপ থেকে "Send Money" সিলেক্ট করে উপরের নম্বরে অগ্রিম টাকা পাঠান, এরপর আপনার নম্বর ও TrxID দিন।',
    instructions_en:
      "Open bKash app -> Send Money to the number above, then enter your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 1,
  },
  {
    id: "pm-nagad",
    slug: "nagad",
    name: "Nagad",
    logo_url: null,
    account_number: "01700-000000",
    account_type: "Personal",
    instructions_bn:
      'নগদ অ্যাপ থেকে "Send Money" করে নিচের ফর্মে আপনার নগদ নম্বর ও TrxID লিখুন।',
    instructions_en:
      "Send Money via Nagad app to the number above, then submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 2,
  },
  {
    id: "pm-rocket",
    slug: "rocket",
    name: "Rocket",
    logo_url: null,
    account_number: "01700-000000-0",
    account_type: "Personal",
    instructions_bn: "রকেট থেকে Send Money করে TrxID ও আপনার নম্বর দিন।",
    instructions_en: "Send Money via Rocket and submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 3,
  },
];

export async function getPublicPaymentMethods(): Promise<PublicPaymentMethod[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_PAYMENT_METHODS;
    const { data, error } = await supabase
      .from("payment_methods")
      .select(
        "id, slug, name, logo_url, account_number, account_type, instructions_bn, instructions_en, require_trxid, require_screenshot, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_PAYMENT_METHODS;
    return data as PublicPaymentMethod[];
  } catch {
    return FALLBACK_PAYMENT_METHODS;
  }
}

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
  includes_domain: boolean;
  domain_addon_price: number;
  after_service_months: number;
  included_feature_limit: number;
  custom_feature_limit: number;
  extra_feature_price: number;
  custom_feature_price: number;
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
  brand_color: string;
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
    thumbnail: "/templates/photos/fashion-hero.jpg",
    default_config: {
      primaryColor: "#121829",
      accentColor: "#E8590C",
      fontPair: "modern-bangla",
      heroTitle: "ঈদ ও প্রতিদিনের স্টাইলিশ কালেকশন",
      heroSubtitle: "হাতে বাছাই করা কাপড়, সারা দেশে দ্রুত হোম ডেলিভারি।",
      homeSections: ["hero", "categories", "featured", "offers", "reviews", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/cosmetics-hero.jpg",
    default_config: {
      primaryColor: "#064E3B",
      accentColor: "#0D9488",
      fontPair: "classic-bangla",
      heroTitle: "অথেনটিক স্কিনকেয়ার, সরাসরি আপনার হাতে",
      heroSubtitle: "১০০% অরিজিনাল প্রোডাক্ট ও সহজ রিটার্ন সুবিধা।",
      homeSections: ["hero", "categories", "featured", "reviews", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/food-hero.jpg",
    default_config: {
      primaryColor: "#78350F",
      accentColor: "#E8590C",
      fontPair: "warm-bangla",
      heroTitle: "ঘরের স্বাদে তাজা কেক ও খাবার",
      heroSubtitle: "অর্ডার করলেই ফ্রেশ তৈরি করে পৌঁছে দেওয়া হয়।",
      homeSections: ["hero", "featured", "categories", "offers", "reviews", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/gadgets-hero.jpg",
    default_config: {
      primaryColor: "#0F172A",
      accentColor: "#E8590C",
      fontPair: "tech-clean",
      heroTitle: "স্মার্ট গ্যাজেট ও অফিশিয়াল ওয়ারেন্টি",
      heroSubtitle: "সেরা দামে আসল অ্যাক্সেসরিজ ও ক্যাশ অন ডেলিভারি।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/jewellery-hero.jpg",
    default_config: {
      primaryColor: "#1C1917",
      accentColor: "#D97706",
      fontPair: "editorial-serif",
      heroTitle: "হাতে গড়া গহনার অনন্য সংগ্রহ",
      heroSubtitle: "প্রতিটি অনুষ্ঠানের জন্য যত্নে তৈরি ডিজাইন।",
      homeSections: ["hero", "featured", "categories", "about", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/kids-hero.jpg",
    default_config: {
      primaryColor: "#0369A1",
      accentColor: "#E8590C",
      fontPair: "friendly-round",
      heroTitle: "সোনামণিদের জন্য নিরাপদ ও আরামদায়ক পণ্য",
      heroSubtitle: "বয়স অনুযায়ী ক্যাটাগরি ও সহজ সাইজ গাইড।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: false,
    sort_order: 6,
  },
  {
    id: "tpl-grocery",
    slug: "grocery-daily",
    name_bn: "গ্রোসারি ও অর্গানিক ফুড",
    name_en: "Grocery & Organic Food",
    description_bn: "মধু, ঘি, মসলা, চাল ও নিত্যপণ্যের দ্রুত অর্ডার করার স্টোর।",
    description_en: "Fast-add catalog store for organic honey, ghee, spices, and everyday groceries.",
    shop_type: "grocery",
    style_tags: ["fast-add", "catalog", "practical"],
    thumbnail: "/templates/photos/grocery-hero.jpg",
    default_config: {
      primaryColor: "#14532D",
      accentColor: "#E8590C",
      fontPair: "modern-bangla",
      heroTitle: "খাঁটি ঘি, মধু ও নিত্যপ্রয়োজনীয় পণ্য",
      heroSubtitle: "এক ক্লিকে কার্টে যোগ করুন, ঘরে বসে ডেলিভারি পান।",
      homeSections: ["hero", "categories", "featured", "offers", "faq", "about"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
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
    thumbnail: "/templates/photos/gifts-hero.jpg",
    default_config: {
      primaryColor: "#3B0764",
      accentColor: "#DB2777",
      fontPair: "warm-bangla",
      heroTitle: "প্রিয়জনের জন্য কাস্টম গিফট ও ক্রাফট",
      heroSubtitle: "আপনার বার্তাসহ সুন্দর প্যাকিংয়ে ডেলিভারি।",
      homeSections: ["hero", "featured", "categories", "about", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: true,
    sort_order: 8,
  },
  {
    id: "tpl-footwear",
    slug: "footwear-bags",
    name_bn: "জুতা ও লেদার ব্যাগ",
    name_en: "Footwear & Leather Bags",
    description_bn: "স্নিকার, লোফার, স্যান্ডেল ও লেদার ব্যাগের জন্য বোল্ড স্টোর।",
    description_en: "Bold urban storefront built for sneakers, leather shoes, and everyday bags.",
    shop_type: "footwear",
    style_tags: ["bold", "urban", "sizes"],
    thumbnail: "/templates/photos/footwear-hero.jpg",
    default_config: {
      primaryColor: "#18181B",
      accentColor: "#E8590C",
      fontPair: "tech-clean",
      heroTitle: "প্রিমিয়াম লেদার সু ও স্টাইলিশ ব্যাগ",
      heroSubtitle: "সাইজ চার্ট, দ্রুত এক্সচেঞ্জ ও সারা দেশে ক্যাশ অন ডেলিভারি।",
      homeSections: ["hero", "categories", "featured", "offers", "reviews", "about"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: true,
    is_new: true,
    sort_order: 9,
  },
  {
    id: "tpl-homedecor",
    slug: "home-decor",
    name_bn: "হোম ডেকোর ও ফার্নিচার",
    name_en: "Home Decor & Furniture",
    description_bn: "ঘরের সাজসজ্জা, পর্দা, বেডশিট ও আধুনিক ফার্নিচারের শোরুম।",
    description_en: "Architectural showroom for bedsheets, curtains, lighting, and modern home decor.",
    shop_type: "homedecor",
    style_tags: ["editorial", "clean", "showroom"],
    thumbnail: "/templates/photos/homedecor-hero.jpg",
    default_config: {
      primaryColor: "#1E293B",
      accentColor: "#D97706",
      fontPair: "editorial-serif",
      heroTitle: "আপনার ঘরের জন্য আধুনিক ডেকোর ও ফার্নিচার",
      heroSubtitle: "কাস্টম সাইজ অর্ডার ও ঢাকার ভেতরে ইনস্টলেশন সুবিধা।",
      homeSections: ["hero", "featured", "categories", "about", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: true,
    sort_order: 10,
  },
  {
    id: "tpl-watches",
    slug: "watches-eyewear",
    name_bn: "ঘড়ি, চশমা ও লাইফস্টাইল",
    name_en: "Watches & Eyewear",
    description_bn: "হাতঘড়ি, সানগ্লাস ও পুরুষ-নারীর অ্যাক্সেসরিজের প্রিমিয়াম স্টোর।",
    description_en: "Sleek luxury grid for wristwatches, sunglasses, and personal lifestyle gear.",
    shop_type: "watches",
    style_tags: ["luxury", "dark", "minimal"],
    thumbnail: "/templates/photos/watches-hero.jpg",
    default_config: {
      primaryColor: "#0F172A",
      accentColor: "#0D9488",
      fontPair: "tech-clean",
      heroTitle: "আসল হাতঘড়ি ও প্রিমিয়াম সানগ্লাস কালেকশন",
      heroSubtitle: "বক্স, ওয়ারেন্টি কার্ড ও গিফট র‍্যাপিংসহ ডেলিভারি।",
      homeSections: ["hero", "featured", "categories", "offers", "reviews", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: true,
    sort_order: 11,
  },
  {
    id: "tpl-books",
    slug: "books-stationery",
    name_bn: "বই, কোর্স ও স্টেশনারি",
    name_en: "Books & Stationery",
    description_bn: "ইসলামিক বই, উপন্যাস, জার্নাল ও অফিস স্টেশনারির দ্রুত অর্ডার শপ।",
    description_en: "Reader-friendly catalog for books, notebooks, planners, and stationery sets.",
    shop_type: "books",
    style_tags: ["organized", "catalog", "search"],
    thumbnail: "/templates/photos/books-hero.jpg",
    default_config: {
      primaryColor: "#121829",
      accentColor: "#2563EB",
      fontPair: "classic-bangla",
      heroTitle: "সেরা বই, প্ল্যানার ও স্টেশনারি কালেকশন",
      heroSubtitle: "লেখক ও বিষয় অনুযায়ী সহজে খুঁজুন এবং এক ক্লিকে অর্ডার করুন।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: true,
    sort_order: 12,
  },
  {
    id: "tpl-pharmacy",
    slug: "pharmacy-wellness",
    name_bn: "ফার্মেসি, হেলথ ও ওয়েলনেস",
    name_en: "Pharmacy & Wellness",
    description_bn: "সাপ্লিমেন্ট, মেডিকেল ডিভাইস ও ওয়েলনেস পণ্যের নির্ভরযোগ্য অনলাইন ফার্মেসি।",
    description_en: "High-trust pharmacy & wellness storefront with prescription upload and quick reorder.",
    shop_type: "pharmacy",
    style_tags: ["trusted", "clean", "catalog"],
    thumbnail: "/templates/photos/pharmacy-hero.jpg",
    default_config: {
      primaryColor: "#064E3B",
      accentColor: "#10B981",
      fontPair: "modern-bangla",
      heroTitle: "বিশ্বস্ত হেলথকেয়ার ও ওয়েলনেস প্রোডাক্ট",
      heroSubtitle: "প্রেসক্রিপশন আপলোড ও জরুরি হোম ডেলিভারি সুবিধা।",
      homeSections: ["hero", "categories", "featured", "offers", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: false,
    is_new: true,
    sort_order: 13,
  },
  {
    id: "tpl-custom",
    slug: "custom-business",
    name_bn: "কাস্টম / যেকোনো ব্যবসা",
    name_en: "Custom & Multi-Purpose Store",
    description_bn: "পোষা প্রাণী, অটো পার্টস, ডিজিটাল প্রোডাক্ট বা যেকোনো নিজস্ব ব্যবসার নমনীয় স্টোর।",
    description_en: "Ultra-flexible store architecture adaptable to pet supplies, digital goods, services, or any niche.",
    shop_type: "custom",
    style_tags: ["flexible", "modern", "custom"],
    thumbnail: "/templates/photos/custom-hero.jpg",
    default_config: {
      primaryColor: "#121829",
      accentColor: "#E8590C",
      fontPair: "modern-bangla",
      heroTitle: "আপনার ব্র্যান্ডের নিজস্ব ডিজিটাল স্টোর",
      heroSubtitle: "আপনার ব্যবসার ধরন অনুযায়ী সম্পূর্ণ কাস্টম সেকশন ও চেকআউট।",
      homeSections: ["hero", "categories", "featured", "offers", "reviews", "about", "faq"],
    },
    included_pages: DEFAULT_PAGES_LIST,
    base_price: 3999,
    is_featured: true,
    is_new: true,
    sort_order: 14,
  },
];

export const FALLBACK_FEATURES: PublicFeature[] = [
  { id: "ft-1", slug: "product-catalogue", name_bn: "ক্যাটাগরি ও সার্চসহ পণ্য ক্যাটালগ", name_en: "Product catalogue with categories and search", description_bn: "ক্রেতারা সহজে ক্যাটাগরি ও সার্চ দিয়ে পণ্য খুঁজে পাবেন।", description_en: "Customers browse products by category and instant search.", group_key: "selling", icon: "grid", addon_price: 300, is_popular: false, sort_order: 1 },
  { id: "ft-2", slug: "cart-checkout", name_bn: "কার্ট ও সিঙ্গেল-পেজ চেকআউট", name_en: "Cart and single-page checkout", description_bn: "একাধিক পণ্য কার্টে যোগ করে ১ মিনিটে অর্ডার করার সুবিধা।", description_en: "Persistent shopping cart and mobile-friendly single-page checkout.", group_key: "selling", icon: "shopping-bag", addon_price: 300, is_popular: false, sort_order: 2 },
  { id: "ft-3", slug: "product-variants", name_bn: "সাইজ, রঙ ও স্টক কাউন্ট", name_en: "Product variants and stock count", description_bn: "প্রতিটি পণ্যের সাইজ, রঙ ও স্টক সংখ্যা দেখানো ও নিয়ন্ত্রণ করা।", description_en: "Support size/color options with per-variant stock tracking.", group_key: "selling", icon: "layers", addon_price: 400, is_popular: true, sort_order: 3 },
  { id: "ft-4", slug: "discount-coupons", name_bn: "ডিসকাউন্ট কুপন ও অফার প্রাইস", name_en: "Discount coupons and offer prices", description_bn: "কুপন কোড ও সীমিত সময়ের অফার প্রাইস চালানোর সুবিধা।", description_en: "Promo codes and strikethrough sale pricing.", group_key: "selling", icon: "tag", addon_price: 400, is_popular: false, sort_order: 4 },
  { id: "ft-5", slug: "flash-sale-timer", name_bn: "ফ্ল্যাশ সেল কাউন্টডাউন টাইমার", name_en: "Flash sale countdown timer", description_bn: "হোম পেজে লাইভ অফারের কাউন্টডাউন ব্যানার।", description_en: "Urgency countdown bar for limited-time offers and Eid campaigns.", group_key: "selling", icon: "clock", addon_price: 350, is_popular: true, sort_order: 5 },
  { id: "ft-6", slug: "wishlist-save", name_bn: "উইশলিস্ট / পছন্দের তালিকা", name_en: "Customer wishlist and saved items", description_bn: "ক্রেতারা পছন্দের পণ্য সেভ করে পরে কিনতে পারবেন।", description_en: "Allow shoppers to save favorite items for later.", group_key: "selling", icon: "heart", addon_price: 300, is_popular: false, sort_order: 6 },
  { id: "ft-7", slug: "combo-bundles", name_bn: "কম্বো প্যাক ও বান্ডেল অফার", name_en: "Combo packs and bundle pricing", description_bn: "একাধিক পণ্য একসাথে বান্ডেল ডিসকাউন্টে বিক্রি।", description_en: "Sell curated product combos at special bundle prices.", group_key: "selling", icon: "package", addon_price: 450, is_popular: false, sort_order: 7 },
  { id: "ft-8", slug: "related-upsell", name_bn: "সম্পর্কিত পণ্য ও আপসেল সাজেশন", name_en: "Related products and cart upsells", description_bn: "চেকআউটের আগে বাড়তি পণ্য সাজেশন দেখানো।", description_en: "Increase average order value with related items in product and cart view.", group_key: "selling", icon: "sparkles", addon_price: 300, is_popular: false, sort_order: 8 },
  { id: "ft-9", slug: "quick-view-modal", name_bn: "কুইক ভিউ ও ১-ক্লিক অর্ডার বাটন", name_en: "Quick view & 1-click instant order", description_bn: "পেজ রিলোড ছাড়াই পপআপে ছবি দেখে সরাসরি অর্ডার।", description_en: "Modal product preview with direct Order Now shortcut.", group_key: "selling", icon: "zap", addon_price: 350, is_popular: false, sort_order: 9 },
  { id: "ft-10", slug: "wholesale-tiered", name_bn: "হোলসেল / পরিমাণভিত্তিক দাম", name_en: "Wholesale & quantity tier pricing", description_bn: "বেশি পরিমাণ কিনলে অটোমেটিক পাইকারি রেট।", description_en: "Volume pricing tiers for wholesale and bulk buyers.", group_key: "selling", icon: "layers", addon_price: 500, is_popular: false, sort_order: 10 },
  { id: "ft-11", slug: "cash-on-delivery", name_bn: "ক্যাশ অন ডেলিভারি", name_en: "Cash on delivery", description_bn: "পণ্য হাতে পেয়ে টাকা পরিশোধের অপশন।", description_en: "Allow customers to pay in cash upon delivery.", group_key: "payment", icon: "banknote", addon_price: 250, is_popular: false, sort_order: 11 },
  { id: "ft-12", slug: "manual-mfs-payment", name_bn: "বিকাশ / নগদ / রকেট পেমেন্ট", name_en: "bKash / Nagad / Rocket payment flow", description_bn: "ব্র্যান্ডেড পেমেন্ট শীট, কপি বাটন ও TrxID ভেরিফিকেশন।", description_en: "Branded bKash/Nagad checkout sheet with sender number + TrxID capture.", group_key: "payment", icon: "smartphone", addon_price: 300, is_popular: true, sort_order: 12 },
  { id: "ft-13", slug: "online-payment-gateway", name_bn: "অনলাইন পেমেন্ট গেটওয়ে (SSLCommerz / bKash)", name_en: "Online payment gateway (SSLCommerz / bKash merchant)", description_bn: "স্বয়ংক্রিয় কার্ড ও মার্চেন্ট বিকাশ পেমেন্ট।", description_en: "Automated card & merchant wallet checkout (requires merchant credentials).", group_key: "payment", icon: "credit-card", addon_price: 1000, is_popular: false, sort_order: 13 },
  { id: "ft-14", slug: "partial-advance-cod", name_bn: "আংশিক অগ্রিম + বাকি টাকা COD", name_en: "Partial advance + Cash on Delivery", description_bn: "ডেলিভারি চার্জ বা নির্দিষ্ট % অগ্রিম নিয়ে বাকি COD।", description_en: "Split checkout total into upfront MFS advance and remaining COD balance.", group_key: "payment", icon: "shield-check", addon_price: 350, is_popular: true, sort_order: 14 },
  { id: "ft-15", slug: "auto-invoice-pdf", name_bn: "অটো পিডিএফ ইনভয়েস ও রিসিট", name_en: "Automated PDF invoice & receipt", description_bn: "অর্ডার কনফার্ম হলেই প্রিন্টেবল রিসিট ও ইনভয়েস তৈরি।", description_en: "Generate downloadable branded invoice/receipt per order.", group_key: "payment", icon: "file-text", addon_price: 350, is_popular: false, sort_order: 15 },
  { id: "ft-16", slug: "delivery-zones", name_bn: "এলাকাভিত্তিক ডেলিভারি চার্জ", name_en: "Delivery charge by zone (inside / outside Dhaka)", description_bn: "ঢাকার ভেতরে ও বাইরে আলাদা ডেলিভারি চার্জ সেট করা।", description_en: "Automatic delivery fee calculation for Inside vs Outside Dhaka.", group_key: "delivery", icon: "truck", addon_price: 250, is_popular: false, sort_order: 16 },
  { id: "ft-17", slug: "free-shipping-bar", name_bn: "ফ্রি ডেলিভারি প্রোগ্রেস বার", name_en: "Free shipping threshold progress bar", description_bn: "নির্দিষ্ট টাকার বেশি কিনলে ফ্রি ডেলিভারি বার।", description_en: "Dynamic progress banner encouraging larger cart for free shipping.", group_key: "delivery", icon: "truck", addon_price: 300, is_popular: false, sort_order: 17 },
  { id: "ft-18", slug: "courier-integration", name_bn: "কুরিয়ার ইন্টিগ্রেশন (Steadfast / Pathao / RedX)", name_en: "Courier integration (Steadfast, Pathao, RedX)", description_bn: "অ্যাডমিন থেকে এক ক্লিকে কুরিয়ারে পার্সেল বুকিং ও ট্র্যাকিং।", description_en: "Send confirmed orders to Steadfast, Pathao, or RedX from shop dashboard.", group_key: "delivery", icon: "package", addon_price: 900, is_popular: true, sort_order: 18 },
  { id: "ft-19", slug: "same-day-slot", name_bn: "ডেলিভারি ডেট ও টাইম স্লট পিকার", name_en: "Delivery date & time slot picker", description_bn: "কেক বা খাবারের অর্ডারে তারিখ ও সময় বেছে নেওয়া।", description_en: "Let buyers select preferred delivery date and time slot.", group_key: "delivery", icon: "calendar", addon_price: 350, is_popular: false, sort_order: 19 },
  { id: "ft-20", slug: "seller-order-dashboard", name_bn: "সেলার অর্ডার ও স্টক ড্যাশবোর্ড", name_en: "Seller order & inventory dashboard", description_bn: "মোবাইল থেকেই পণ্য, অর্ডার, স্টক ও পেমেন্ট পরিচালনা।", description_en: "Full admin dashboard for the shop owner to manage products and orders.", group_key: "orders", icon: "layout-dashboard", addon_price: 300, is_popular: false, sort_order: 20 },
  { id: "ft-21", slug: "client-account-portal", name_bn: "ক্রেতা প্রোফাইল ও রি-অর্ডার ড্যাশবোর্ড", name_en: "Customer account & order history portal", description_bn: "ক্রেতারা লগইন করে আগের অর্ডার, ঠিকানা ও রিসিট দেখতে পারবেন।", description_en: "Logged-in shopper portal with saved address, past orders, and 1-click reorder.", group_key: "orders", icon: "user", addon_price: 450, is_popular: true, sort_order: 21 },
  { id: "ft-22", slug: "sms-confirmation", name_bn: "এসএমএসের মাধ্যমে অর্ডার কনফার্মেশন", name_en: "Order confirmation by SMS", description_bn: "অর্ডার করলেই ক্রেতার ফোনে স্বয়ংক্রিয় SMS যাবে।", description_en: "Send automated Bangla/English SMS confirmation on order creation.", group_key: "orders", icon: "message-square", addon_price: 600, is_popular: false, sort_order: 22 },
  { id: "ft-23", slug: "order-tracking-page", name_bn: "ক্রেতার জন্য অর্ডার ট্র্যাকিং পেজ", name_en: "Customer order tracking page", description_bn: "অর্ডার কোড ও ফোন নম্বর দিয়ে ক্রেতা নিজেই স্ট্যাটাস দেখবেন।", description_en: "Public order status lookup using order code and phone number.", group_key: "orders", icon: "search", addon_price: 250, is_popular: false, sort_order: 23 },
  { id: "ft-24", slug: "return-exchange-request", name_bn: "রিটার্ন ও সাইজ এক্সচেঞ্জ রিকোয়েস্ট", name_en: "Return & exchange request portal", description_bn: "ক্রেতারা ওয়েবসাইট থেকেই সাইজ বদল বা রিটার্ন রিকোয়েস্ট পাঠাতে পারবেন।", description_en: "Self-service return/exchange submission tracked in seller admin.", group_key: "orders", icon: "refresh-cw", addon_price: 400, is_popular: false, sort_order: 24 },
  { id: "ft-25", slug: "prescription-custom-upload", name_bn: "প্রেসক্রিপশন / কাস্টম ফাইল আপলোড", name_en: "Prescription or custom design upload", description_bn: "মেডিসিন বা কাস্টম প্রিন্টের জন্য ছবি আপলোডের সুবিধা।", description_en: "Allow buyers to upload prescription or artwork images at checkout.", group_key: "orders", icon: "upload", addon_price: 350, is_popular: false, sort_order: 25 },
  { id: "ft-26", slug: "chat-buttons", name_bn: "হোয়াটসঅ্যাপ ও মেসেঞ্জার চ্যাট বাটন", name_en: "WhatsApp and Messenger chat buttons", description_bn: "প্রতিটি পেজে ভাসমান WhatsApp ও Messenger বাটন।", description_en: "Floating quick-chat buttons linked to seller WhatsApp & Messenger.", group_key: "contact", icon: "message-circle", addon_price: 250, is_popular: false, sort_order: 26 },
  { id: "ft-27", slug: "contact-map", name_bn: "কন্টাক্ট ফর্ম ও গুগল ম্যাপ", name_en: "Contact form and Google Map", description_bn: "ক্রেতাদের মেসেজ পাঠানোর ফর্ম ও দোকানের লোকেশন ম্যাপ।", description_en: "Contact inquiry form plus embedded Google Map location.", group_key: "contact", icon: "map-pin", addon_price: 250, is_popular: false, sort_order: 27 },
  { id: "ft-28", slug: "faq-accordion", name_bn: "ডায়নামিক প্রশ্নোত্তর (FAQ) সেকশন", name_en: "Interactive FAQ & policy section", description_bn: "ডেলিভারি, রিটার্ন ও সাইজ নিয়ে ক্রেতাদের সাধারণ প্রশ্নের উত্তর।", description_en: "Collapsible FAQ blocks managed from admin.", group_key: "contact", icon: "help-circle", addon_price: 200, is_popular: false, sort_order: 28 },
  { id: "ft-29", slug: "facebook-pixel-capi", name_bn: "ফেসবুক পিক্সেল ও কনভার্সন এপিআই", name_en: "Facebook Pixel and Conversions API", description_bn: "অ্যাড পারফরম্যান্স মাপার জন্য Pixel ও সার্ভার-সাইড CAPI।", description_en: "Meta Pixel + deduplicated server Conversions API tracking.", group_key: "marketing", icon: "activity", addon_price: 600, is_popular: true, sort_order: 29 },
  { id: "ft-30", slug: "seo-setup", name_bn: "এসইও, সাইটম্যাপ ও গুগল ইনডেক্সিং", name_en: "SEO setup (titles, sitemap, Google Search Console)", description_bn: "গুগলে র‍্যাংক করার জন্য মেটা টাইটেল, সাইটম্যাপ ও স্কিমা।", description_en: "Per-page SEO metadata, sitemap.xml, robots.txt, and Product JSON-LD.", group_key: "marketing", icon: "globe", addon_price: 300, is_popular: false, sort_order: 30 },
  { id: "ft-31", slug: "product-reviews", name_bn: "পণ্যে ক্রেতার ছবি ও রিভিউ রেটিং", name_en: "Verified buyer photo reviews & ratings", description_bn: "ক্রেতাদের ছবি ও রিভিউ পণ্যের পেজে দেখানো।", description_en: "Moderated star ratings and photo reviews on product detail pages.", group_key: "marketing", icon: "star", addon_price: 350, is_popular: false, sort_order: 31 },
  { id: "ft-32", slug: "blog-module", name_bn: "ব্লগ, লুকবুক ও গাইড সেকশন", name_en: "Blog, lookbook & buying guides", description_bn: "পণ্যের ব্যবহার ও গাইড নিয়ে আর্টিকেল প্রকাশের সুবিধা।", description_en: "Editorial blog and lookbook articles manageable from admin.", group_key: "marketing", icon: "file-text", addon_price: 450, is_popular: false, sort_order: 32 },
  { id: "ft-33", slug: "social-proof-popups", name_bn: "লাইভ অর্ডার নোটিফিকেশন ব্যাজ", name_en: "Live recent order social proof badge", description_bn: "অন্য ক্রেতারা অর্ডার করলে ছোট নোটিফিকেশন দেখানো।", description_en: "Subtle live purchase proof toast to increase shopper trust.", group_key: "marketing", icon: "bell", addon_price: 300, is_popular: false, sort_order: 33 },
  { id: "ft-34", slug: "bilingual-switch", name_bn: "বাংলা + ইংরেজি ভাষা সুইচ", name_en: "Bangla + English language switch", description_bn: "ক্রেতারা এক ক্লিকে বাংলা ও ইংরেজি ভাষায় সাইট দেখতে পারবেন।", description_en: "Full bilingual Bangla & English UI switch remembered across visits.", group_key: "extras", icon: "languages", addon_price: 400, is_popular: false, sort_order: 34 },
  { id: "ft-35", slug: "logo-design", name_bn: "প্রফেশনাল লোগো ডিজাইন সার্ভিস", name_en: "Custom brand logo design", description_bn: "আপনার দোকানের জন্য নতুন প্রফেশনাল লোগো তৈরি।", description_en: "Custom logo mark and wordmark designed for your store.", group_key: "extras", icon: "sparkles", addon_price: 500, is_popular: false, sort_order: 35 },
  { id: "ft-36", slug: "product-upload-service", name_bn: "পণ্য আপলোড সার্ভিস (৫০টি পর্যন্ত)", name_en: "Managed product upload (up to 50 items)", description_bn: "আপনার পাঠানো ছবি ও দাম আমরাই সাইটে আপলোড করে দেব।", description_en: "Forma uploads, optimizes, and formats up to 50 initial products.", group_key: "extras", icon: "upload", addon_price: 600, is_popular: false, sort_order: 36 },
];

export const FALLBACK_PACKAGES: PublicPackage[] = [
  {
    id: "pkg-basic",
    slug: "basic",
    name_bn: "বেসিক প্যাকেজ",
    name_en: "Basic",
    description_bn: "যেকোনো ২০টি ফিচার বেছে নিন। ডোমেইন ছাড়া ৩,৯৯৯৳ (ডোমেইনসহ ৪,৯৯৯৳)।",
    description_en: "Pick any 20 catalog features. ৳3,999 without domain (৳4,999 with custom domain).",
    price: 3999,
    delivery_days: 4,
    is_highlighted: false,
    sort_order: 1,
    includes_domain: false,
    domain_addon_price: 1000,
    after_service_months: 0,
    included_feature_limit: 20,
    custom_feature_limit: 0,
    extra_feature_price: 300,
    custom_feature_price: 500,
    featureIds: FALLBACK_FEATURES.slice(0, 20).map((f) => f.id),
  },
  {
    id: "pkg-pro",
    slug: "pro",
    name_bn: "প্রো প্যাকেজ",
    name_en: "Pro",
    description_bn: "ডোমেইন + ৬ মাসের ফ্রি সাপোর্টসহ। যেকোনো ২৫টি ফিচার + ৫টি নিজস্ব কাস্টম ফিচার।",
    description_en: "Includes domain + 6 months after-sales service. Pick any 25 features + 5 customer features.",
    price: 6000,
    delivery_days: 5,
    is_highlighted: true,
    sort_order: 2,
    includes_domain: true,
    domain_addon_price: 0,
    after_service_months: 6,
    included_feature_limit: 25,
    custom_feature_limit: 5,
    extra_feature_price: 250,
    custom_feature_price: 400,
    featureIds: FALLBACK_FEATURES.slice(0, 25).map((f) => f.id),
  },
  {
    id: "pkg-ultra",
    slug: "ultra",
    name_bn: "আল্ট্রা প্যাকেজ",
    name_en: "Ultra",
    description_bn: "ডোমেইন + ১ বছরের সম্পূর্ণ ফ্রি সার্ভিস। যেকোনো ৩০টি ফিচার + ১০টি কাস্টম ফিচার।",
    description_en: "Includes domain + 1 year after-sales service. Pick any 30 features + 10 customer features.",
    price: 10000,
    delivery_days: 7,
    is_highlighted: false,
    sort_order: 3,
    includes_domain: true,
    domain_addon_price: 0,
    after_service_months: 12,
    included_feature_limit: 30,
    custom_feature_limit: 10,
    extra_feature_price: 200,
    custom_feature_price: 300,
    featureIds: FALLBACK_FEATURES.slice(0, 30).map((f) => f.id),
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
    question_bn: "প্যাকেজের নির্ধারিত ফিচারের বেশি বা নিজস্ব ফিচার যোগ করলে কী হবে?",
    question_en: "What happens if I select more than the included feature quota?",
    answer_bn: "প্রতিটি প্যাকেজে যেকোনো ফিচার বাছাইয়ের কোটা রয়েছে (বেসিক ২০টি, প্রো ২৫+৫ কাস্টম, আল্ট্রা ৩০+১০ কাস্টম)। কোটার বেশি বাছাই করলে প্রতিটি বাড়তি ফিচারের জন্য নির্ধারিত অতিরিক্ত চার্জ যোগ হবে।",
    answer_en: "Any package lets you pick any features up to its quota (Basic 20, Pro 25+5 custom, Ultra 30+10 custom). Crossing the quota adds a clear per-feature fee.",
    sort_order: 2,
  },
  {
    id: "faq-3",
    question_bn: "বেসিক প্যাকেজে ডোমেইন ছাড়া ও ডোমেইনসহ খরচ কত?",
    question_en: "What is the Basic package price with vs without domain?",
    answer_bn: "বেসিক প্যাকেজ ডোমেইন ছাড়া ৩,৯৯৯৳ এবং কাস্টম ডোমেইনসহ ৪,৯৯৯৳। প্রো (৬,০০০৳) ও আল্ট্রা (১০,০০০৳) প্যাকেজে ডোমেইন ফ্রি যুক্ত থাকে।",
    answer_en: "Basic is ৳3,999 without domain or ৳4,999 with custom domain (+৳1,000). Pro (৳6,000) and Ultra (৳10,000) include domain registration.",
    sort_order: 3,
  },
  {
    id: "faq-4",
    question_bn: "পেমেন্ট কীভাবে করতে হবে এবং রিসিট পাব কি?",
    question_en: "How does payment work and do I get a receipt?",
    answer_bn: "চেকআউটে বিকাশ বা নগদ সিলেক্ট করলে নম্বর ও টাকার পরিমাণ দেখাবে, এরপর আপনার নম্বর ও TrxID দিলে স্বয়ংক্রিয়ভাবে যাচাই ও অফিশিয়াল রিসিট তৈরি হয়ে যাবে।",
    answer_en: "Select bKash or Nagad at checkout to copy the number & amount, enter your sender number and TrxID, and get an instant receipt with automated SMS verification.",
    sort_order: 4,
  },
];

export const FALLBACK_PAGES: Record<string, PublicPageDoc> = {
  about: {
    slug: "about",
    title_bn: "আমাদের সম্পর্কে",
    title_en: "About Forma",
    body_bn: "Forma বাংলাদেশের ছোট ও মাঝারি অনলাইন উদ্যোক্তাদের জন্য তৈরি একটি ওয়েবসাইট বিল্ডিং সার্ভিস।",
    body_en: "Forma helps Bangladeshi online sellers move from manual inbox ordering to their own fast, mobile-first e-commerce website.",
  },
  contact: {
    slug: "contact",
    title_bn: "যোগাযোগ করুন",
    title_en: "Contact Us",
    body_bn: "যেকোনো প্রশ্ন বা কাস্টম রিকোয়ারমেন্টের জন্য আমাদের হোয়াটসঅ্যাপ বা মেসেঞ্জারে যোগাযোগ করুন।",
    body_en: "Reach out via WhatsApp, Messenger, or email for any questions about templates, pricing, or custom store builds.",
  },
  terms: {
    slug: "terms",
    title_bn: "শর্তাবলি",
    title_en: "Terms & Conditions",
    body_bn: "অর্ডার কনফার্ম করার পর নির্ধারিত অগ্রিম পেমেন্ট যাচাই সাপেক্ষে কাজ শুরু হয়।",
    body_en: "Work begins once your advance payment is verified. You will review the staging website before final handover.",
  },
  privacy: {
    slug: "privacy",
    title_bn: "গোপনীয়তা নীতি",
    title_en: "Privacy Policy",
    body_bn: "আপনার দোকানের তথ্য ও ছবি শুধুমাত্র আপনার ওয়েবসাইট তৈরির কাজে ব্যবহৃত হয়।",
    body_en: "Your business details and uploaded assets are used strictly to build your website and communicate order updates.",
  },
  refund: {
    slug: "refund",
    title_bn: "রিফান্ড নীতি",
    title_en: "Refund Policy",
    body_bn: "কাজ শুরু হওয়ার আগে অর্ডার বাতিল করলে পূর্ণ অগ্রিম ফেরত দেওয়া হয়।",
    body_en: "Orders cancelled before build kickoff are eligible for a full advance refund.",
  },
};

export function normalizePackageRow(raw: Record<string, unknown>, featureIds: string[]): PublicPackage {
  const slug = String(raw.slug ?? "basic");
  const tierFallback =
    slug === "ultra"
      ? FALLBACK_PACKAGES[2]
      : slug === "pro" || slug === "business"
        ? FALLBACK_PACKAGES[1]
        : FALLBACK_PACKAGES[0];

  return {
    id: String(raw.id ?? tierFallback.id),
    slug,
    name_bn: String(raw.name_bn ?? tierFallback.name_bn),
    name_en: String(raw.name_en ?? tierFallback.name_en),
    description_bn: String(raw.description_bn ?? tierFallback.description_bn),
    description_en: String(raw.description_en ?? tierFallback.description_en),
    price: typeof raw.price === "number" ? raw.price : tierFallback.price,
    delivery_days: typeof raw.delivery_days === "number" ? raw.delivery_days : tierFallback.delivery_days,
    is_highlighted: Boolean(raw.is_highlighted ?? tierFallback.is_highlighted),
    sort_order: typeof raw.sort_order === "number" ? raw.sort_order : tierFallback.sort_order,
    includes_domain:
      typeof raw.includes_domain === "boolean" ? raw.includes_domain : tierFallback.includes_domain,
    domain_addon_price:
      typeof raw.domain_addon_price === "number" ? raw.domain_addon_price : tierFallback.domain_addon_price,
    after_service_months:
      typeof raw.after_service_months === "number"
        ? raw.after_service_months
        : tierFallback.after_service_months,
    included_feature_limit:
      typeof raw.included_feature_limit === "number"
        ? raw.included_feature_limit
        : tierFallback.included_feature_limit,
    custom_feature_limit:
      typeof raw.custom_feature_limit === "number"
        ? raw.custom_feature_limit
        : tierFallback.custom_feature_limit,
    extra_feature_price:
      typeof raw.extra_feature_price === "number"
        ? raw.extra_feature_price
        : tierFallback.extra_feature_price,
    custom_feature_price:
      typeof raw.custom_feature_price === "number"
        ? raw.custom_feature_price
        : tierFallback.custom_feature_price,
    featureIds,
  };
}

export async function getPublicTemplates(): Promise<PublicTemplate[]> {
  const fallbackBySlug = new Map(FALLBACK_TEMPLATES.map((t) => [t.slug, t]));
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_TEMPLATES;
    const { data, error } = await supabase
      .from("public_templates")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_TEMPLATES;

    const dbRows = (data as PublicTemplate[]).map((row) => {
      const fb = fallbackBySlug.get(row.slug);
      return {
        ...row,
        thumbnail: row.thumbnail || fb?.thumbnail || "",
      };
    });
    const seen = new Set(dbRows.map((r) => r.slug));
    const missingFallbacks = FALLBACK_TEMPLATES.filter((f) => !seen.has(f.slug));
    return [...dbRows, ...missingFallbacks].sort((a, b) => a.sort_order - b.sort_order);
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

    return pkgs.map((p: Record<string, unknown>) =>
      normalizePackageRow(p, map.get(String(p.id)) ?? [])
    );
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
    brand_color: "#E2136E",
    instructions_bn:
      'বিকাশ অ্যাপ থেকে "Send Money" সিলেক্ট করে উপরের নম্বরে অগ্রিম টাকা পাঠান, এরপর Next বাটনে চাপ দিয়ে আপনার নম্বর ও TrxID দিন।',
    instructions_en:
      "Open bKash app -> Send Money to the number above, tap Next, and submit your sender number and TrxID.",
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
    brand_color: "#ED1C24",
    instructions_bn:
      'নগদ অ্যাপ থেকে "Send Money" করে Next বাটনে চাপ দিন এবং আপনার নগদ নম্বর ও TrxID লিখুন।',
    instructions_en:
      "Send Money via Nagad app to the number above, tap Next, and submit your sender number and TrxID.",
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
    brand_color: "#8C3494",
    instructions_bn: "রকেট থেকে Send Money করে Next বাটনে চাপ দিয়ে TrxID ও আপনার নম্বর দিন।",
    instructions_en: "Send Money via Rocket, tap Next, and submit your sender number and TrxID.",
    require_trxid: true,
    require_screenshot: false,
    sort_order: 3,
  },
];

export function resolveMethodBrandColor(slug: string, explicitColor?: unknown): string {
  if (typeof explicitColor === "string" && /^#[0-9a-fA-F]{6}$/.test(explicitColor)) {
    return explicitColor;
  }
  const s = slug.toLowerCase();
  if (s.includes("bkash")) return "#E2136E";
  if (s.includes("nagad")) return "#ED1C24";
  if (s.includes("rocket")) return "#8C3494";
  return "#121829";
}

export async function getPublicPaymentMethods(): Promise<PublicPaymentMethod[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_PAYMENT_METHODS;
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_PAYMENT_METHODS;
    return data.map((row: Record<string, unknown>) => ({
      id: String(row.id),
      slug: String(row.slug ?? "bkash"),
      name: String(row.name ?? "bKash"),
      logo_url: (row.logo_url as string | null) ?? null,
      account_number: String(row.account_number ?? ""),
      account_type: String(row.account_type ?? "Personal"),
      brand_color: resolveMethodBrandColor(String(row.slug ?? ""), row.brand_color),
      instructions_bn: String(row.instructions_bn ?? ""),
      instructions_en: String(row.instructions_en ?? ""),
      require_trxid: Boolean(row.require_trxid ?? true),
      require_screenshot: Boolean(row.require_screenshot ?? false),
      sort_order: typeof row.sort_order === "number" ? row.sort_order : 1,
    }));
  } catch {
    return FALLBACK_PAYMENT_METHODS;
  }
}

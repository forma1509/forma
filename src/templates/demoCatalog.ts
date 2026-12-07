export interface DemoProduct {
  id: string;
  nameBn: string;
  nameEn: string;
  categoryBn: string;
  categoryEn: string;
  price: number;
  oldPrice?: number;
  rating: number;
  tagBn?: string;
  tagEn?: string;
  imageUrl?: string;
  shape: "dress" | "bottle" | "cake" | "earbuds" | "ring" | "toy" | "jar" | "gift";
  tint: string;
}

export interface ShopDemoData {
  shopNameBn: string;
  shopNameEn: string;
  taglineBn: string;
  taglineEn: string;
  heroImageUrl?: string;
  visualStyle: "editorial" | "botanical" | "warm-cafe" | "dark-tech" | "luxury" | "playful" | "organic" | "curated";
  categoriesBn: string[];
  categoriesEn: string[];
  products: DemoProduct[];
}

export interface FlexibleNicheOption {
  id: string;
  baseTemplateSlug: string;
  labelBn: string;
  labelEn: string;
  sampleShopBn: string;
  sampleShopEn: string;
  primary: string;
  accent: string;
}

export const EXTRA_FLEXIBLE_NICHES: FlexibleNicheOption[] = [
  {
    id: "footwear",
    baseTemplateSlug: "fashion-clothing",
    labelBn: "জুতা ও ব্যাগ",
    labelEn: "Shoes & Bags",
    sampleShopBn: "ঢাকা স্ট্রাইড",
    sampleShopEn: "Dhaka Stride",
    primary: "#1C1917",
    accent: "#E8590C",
  },
  {
    id: "homedecor",
    baseTemplateSlug: "gift-craft",
    labelBn: "হোম ডেকোর ও ফার্নিচার",
    labelEn: "Home Decor",
    sampleShopBn: "আলোয় ঘর",
    sampleShopEn: "Aloy Studio",
    primary: "#1E293B",
    accent: "#D97706",
  },
  {
    id: "watches",
    baseTemplateSlug: "gadgets-electronics",
    labelBn: "ঘড়ি ও আইওয়্যার",
    labelEn: "Watches & Eyewear",
    sampleShopBn: "ক্রোনো ঢাকা",
    sampleShopEn: "Chrono Dhaka",
    primary: "#0F172A",
    accent: "#0D9488",
  },
  {
    id: "books",
    baseTemplateSlug: "kids-baby",
    labelBn: "বই ও স্টেশনারি",
    labelEn: "Books & Stationery",
    sampleShopBn: "পাতা ও কলম",
    sampleShopEn: "Pata & Kolom",
    primary: "#121829",
    accent: "#2563EB",
  },
  {
    id: "pharmacy",
    baseTemplateSlug: "cosmetics-beauty",
    labelBn: "হেলথ ও ওয়েলনেস",
    labelEn: "Health & Wellness",
    sampleShopBn: "সুরক্ষা কেয়ার",
    sampleShopEn: "Surokkha Care",
    primary: "#064E3B",
    accent: "#10B981",
  },
  {
    id: "custom",
    baseTemplateSlug: "fashion-clothing",
    labelBn: "অন্য যেকোনো ব্যবসা",
    labelEn: "Custom Business",
    sampleShopBn: "আপনার ব্র্যান্ড",
    sampleShopEn: "Your Brand BD",
    primary: "#121829",
    accent: "#E8590C",
  },
];

export const SHOP_DEMO_DATA: Record<string, ShopDemoData> = {
  fashion: {
    shopNameBn: "মেঘলা বুটিক",
    shopNameEn: "Meghla Boutique",
    taglineBn: "দেশি তাঁত ও ফ্যাশন কালেকশন",
    taglineEn: "Handpicked sarees & modest wear",
    heroImageUrl: "/templates/fashion-kurti.jpg",
    visualStyle: "editorial",
    categoriesBn: ["জামদানি শাড়ি", "থ্রি-পিস", "পাঞ্জাবি", "ওড়না"],
    categoriesEn: ["Jamdani", "Three-Piece", "Panjabi", "Dupatta"],
    products: [
      { id: "p1", nameBn: "হ্যান্ডলুম কটন থ্রি-পিস", nameEn: "Embroidered Cotton Kurti Set", categoryBn: "থ্রি-পিস", categoryEn: "Three-Piece", price: 2450, oldPrice: 2800, rating: 4.9, tagBn: "নতুন কালেকশন", tagEn: "New Drop", imageUrl: "/templates/fashion-kurti.jpg", shape: "dress", tint: "#FDE8DF" },
      { id: "p2", nameBn: "ইন্ডিয়ান সিল্ক জামদানি", nameEn: "Silk Loom Jamdani", categoryBn: "জামদানি শাড়ি", categoryEn: "Jamdani", price: 3290, oldPrice: 3650, rating: 4.8, tagBn: "বেস্টসেলার", tagEn: "Bestseller", imageUrl: "/templates/jewelry-set.jpg", shape: "dress", tint: "#E2E8F0" },
      { id: "p3", nameBn: "প্রিমিয়াম কটন পাঞ্জাবি", nameEn: "Premium Cotton Panjabi", categoryBn: "পাঞ্জাবি", categoryEn: "Panjabi", price: 1350, rating: 4.7, shape: "dress", tint: "#FEF3C7" },
      { id: "p4", nameBn: "ব্লক প্রিন্ট ওড়না সেট", nameEn: "Block Print Dupatta", categoryBn: "ওড়না", categoryEn: "Dupatta", price: 790, rating: 4.8, shape: "dress", tint: "#DCFCE7" },
    ],
  },
  cosmetics: {
    shopNameBn: "সাজঘর বিউটি",
    shopNameEn: "Shajghor Beauty",
    taglineBn: "১০০% অথেনটিক স্কিনকেয়ার",
    taglineEn: "Authentic Korean & botanical skincare",
    heroImageUrl: "/templates/cosmetics-serum.jpg",
    visualStyle: "botanical",
    categoriesBn: ["ফেস সিরাম", "সানস্ক্রিন", "ক্লিনজার", "লিপ কেয়ার"],
    categoriesEn: ["Serums", "Sunscreen", "Cleanser", "Lip Care"],
    products: [
      { id: "p1", nameBn: "নিয়াসিনামাইড গ্লো সিরাম", nameEn: "Niacinamide Glow Serum", categoryBn: "ফেস সিরাম", categoryEn: "Serums", price: 950, oldPrice: 1150, rating: 4.9, tagBn: "বেস্টসেলার", tagEn: "Bestseller", imageUrl: "/templates/cosmetics-serum.jpg", shape: "bottle", tint: "#FCE7F3" },
      { id: "p2", nameBn: "হালকা জেল সানস্ক্রিন SPF50", nameEn: "Light Gel Sunscreen SPF50", categoryBn: "সানস্ক্রিন", categoryEn: "Sunscreen", price: 890, rating: 4.8, tagBn: "অথেনটিক", tagEn: "100% Authentic", imageUrl: "/templates/cosmetics-serum.jpg", shape: "bottle", tint: "#FEF3C7" },
      { id: "p3", nameBn: "জেন্টল হাইড্রেটিং ফেসওয়াশ", nameEn: "Gentle Hydrating Cleanser", categoryBn: "ক্লিনজার", categoryEn: "Cleanser", price: 650, rating: 4.7, shape: "bottle", tint: "#E0F2FE" },
      { id: "p4", nameBn: "রোজ লিপ স্লিপিং মাস্ক", nameEn: "Rose Lip Sleeping Mask", categoryBn: "লিপ কেয়ার", categoryEn: "Lip Care", price: 490, rating: 4.9, shape: "bottle", tint: "#FFE4E6" },
    ],
  },
  food: {
    shopNameBn: "তৃপ্তি হোম কিচেন",
    shopNameEn: "Tripti Home Kitchen",
    taglineBn: "তাজা ঘরোয়া কেক ও খাবার",
    taglineEn: "Small-batch baked cakes & pickles",
    heroImageUrl: "/templates/food-cake.jpg",
    visualStyle: "warm-cafe",
    categoriesBn: ["হোমমেড কেক", "আচার", "মিষ্টি", "স্ন্যাকস"],
    categoriesEn: ["Cakes", "Pickles", "Sweets", "Snacks"],
    products: [
      { id: "p1", nameBn: "চকলেট ফাজ কেক (১ পাউন্ড)", nameEn: "Dark Chocolate Fudge Cake", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 850, oldPrice: 990, rating: 5.0, tagBn: "সেম-ডে ডেলিভারি", tagEn: "Same-Day", imageUrl: "/templates/food-cake.jpg", shape: "cake", tint: "#FEF3C7" },
      { id: "p2", nameBn: "সুন্দরবনের মধু ও আচার কম্বো", nameEn: "Artisan Pickle & Honey Jar", categoryBn: "আচার", categoryEn: "Pickles", price: 580, rating: 4.9, tagBn: "হোমমেড", tagEn: "Homemade", imageUrl: "/templates/grocery-honey.jpg", shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "ভ্যানিলা স্পঞ্জ টি-কেক", nameEn: "Vanilla Butter Tea Cake", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 520, rating: 4.8, shape: "cake", tint: "#FDE8DF" },
      { id: "p4", nameBn: "ঘিয়ে ভাজা রসমালাই (৫০০ গ্রাম)", nameEn: "Pure Ghee Roshmalai (500g)", categoryBn: "মিষ্টি", categoryEn: "Sweets", price: 460, rating: 4.9, shape: "cake", tint: "#DCFCE7" },
    ],
  },
  gadgets: {
    shopNameBn: "টেকপাড়া",
    shopNameEn: "TechPara BD",
    taglineBn: "স্মার্ট গ্যাজেট ও ওয়ারেন্টি",
    taglineEn: "Flagship audio & smart wearables",
    visualStyle: "dark-tech",
    categoriesBn: ["ইয়ারবাডস", "স্মার্টওয়াচ", "পাওয়ারব্যাংক", "ক্যাবল"],
    categoriesEn: ["Earbuds", "Watches", "Power Banks", "Cables"],
    products: [
      { id: "p1", nameBn: "ANC ওয়্যারলেস ইয়ারবাডস Pro", nameEn: "ANC Wireless Earbuds Pro", categoryBn: "ইয়ারবাডস", categoryEn: "Earbuds", price: 1850, oldPrice: 2200, rating: 4.9, tagBn: "৬ মাস ওয়ারেন্টি", tagEn: "6m Warranty", shape: "earbuds", tint: "#0F172A" },
      { id: "p2", nameBn: "AMOLED কলিং স্মার্টওয়াচ", nameEn: "AMOLED Calling Watch", categoryBn: "স্মার্টওয়াচ", categoryEn: "Watches", price: 2490, oldPrice: 2890, rating: 4.8, tagBn: "ফ্ল্যাশ ডিল", tagEn: "Flash Deal", shape: "earbuds", tint: "#1E293B" },
      { id: "p3", nameBn: "২০,০০০mAh ফাস্ট পাওয়ারব্যাংক", nameEn: "20,000mAh Fast Powerbank", categoryBn: "পাওয়ারব্যাংক", categoryEn: "Power Banks", price: 1590, rating: 4.7, shape: "earbuds", tint: "#18181B" },
      { id: "p4", nameBn: "ব্রেইডেড টাইপ-সি ফাস্ট ক্যাবল", nameEn: "Braided Type-C 65W Cable", categoryBn: "ক্যাবল", categoryEn: "Cables", price: 350, rating: 4.8, shape: "earbuds", tint: "#0F172A" },
    ],
  },
  jewellery: {
    shopNameBn: "নূপুর জুয়েলস",
    shopNameEn: "Nupur Jewels",
    taglineBn: "হাতে গড়া গহনা ও চুড়ি",
    taglineEn: "Handcrafted heritage gold & jhumkas",
    heroImageUrl: "/templates/jewelry-set.jpg",
    visualStyle: "luxury",
    categoriesBn: ["নেকলেস", "কানের দুল", "চুড়ি", "আংটি"],
    categoriesEn: ["Necklaces", "Earrings", "Bangles", "Rings"],
    products: [
      { id: "p1", nameBn: "অ্যান্টিক পার্ল ও গোল্ড চোকার", nameEn: "Heritage Gold & Jhumka Set", categoryBn: "নেকলেস", categoryEn: "Necklaces", price: 1190, oldPrice: 1400, rating: 4.9, tagBn: "হ্যান্ডমেড", tagEn: "Handcrafted", imageUrl: "/templates/jewelry-set.jpg", shape: "ring", tint: "#1C1917" },
      { id: "p2", nameBn: "মঙ্গলসূত্র ও কানের দুল", nameEn: "Artisan Bridal Earring Pair", categoryBn: "কানের দুল", categoryEn: "Earrings", price: 620, rating: 4.8, imageUrl: "/templates/jewelry-set.jpg", shape: "ring", tint: "#292524" },
      { id: "p3", nameBn: "গোল্ড-প্লেটেড চুড়ি জোড়া", nameEn: "Gold-Plated Bangles Pair", categoryBn: "চুড়ি", categoryEn: "Bangles", price: 780, rating: 4.8, shape: "ring", tint: "#FFEDD5" },
      { id: "p4", nameBn: "মুক্তা ও স্টোন আংটি", nameEn: "Pearl Adjustable Ring", categoryBn: "আংটি", categoryEn: "Rings", price: 320, rating: 4.7, shape: "ring", tint: "#FCE7F3" },
    ],
  },
  kids: {
    shopNameBn: "খুকুমণি স্টোর",
    shopNameEn: "Khukumoni Kids",
    taglineBn: "সোনামণিদের পোশাক ও খেলনা",
    taglineEn: "Organic baby toys & nursery crafts",
    heroImageUrl: "/templates/kids-toys.jpg",
    visualStyle: "playful",
    categoriesBn: ["বেবি ড্রেস", "খেলনা", "বই", "গিফট সেট"],
    categoriesEn: ["Baby Wear", "Toys", "Books", "Gift Sets"],
    products: [
      { id: "p1", nameBn: "মন্টেসরি উডেন টয় ও বানি সেট", nameEn: "Montessori Toy & Plush Bunny", categoryBn: "খেলনা", categoryEn: "Toys", price: 950, oldPrice: 1150, rating: 4.9, tagBn: "নিরাপদ ও অরগানিক", tagEn: "Baby Safe", imageUrl: "/templates/kids-toys.jpg", shape: "toy", tint: "#E0F2FE" },
      { id: "p2", nameBn: "১০০% কটন বেবি রোমপার", nameEn: "100% Cotton Romper Set", categoryBn: "বেবি ড্রেস", categoryEn: "Baby Wear", price: 750, rating: 4.8, imageUrl: "/templates/fashion-kurti.jpg", shape: "dress", tint: "#FEF3C7" },
      { id: "p3", nameBn: "নিউবর্ন গিফট বক্স (৫ পিস)", nameEn: "Newborn 5-Piece Gift Box", categoryBn: "গিফট সেট", categoryEn: "Gift Sets", price: 1290, rating: 4.9, shape: "gift", tint: "#FCE7F3" },
      { id: "p4", nameBn: "সফট অ্যাক্টিভিটি বই", nameEn: "Soft Cloth Story Book", categoryBn: "বই", categoryEn: "Books", price: 390, rating: 4.8, shape: "toy", tint: "#DCFCE7" },
    ],
  },
  grocery: {
    shopNameBn: "সবুজ বাজার",
    shopNameEn: "Sobuj Bazar",
    taglineBn: "খাঁটি ঘি, মধু ও অর্গানিক",
    taglineEn: "Pure Sundarbans honey, ghee & farm spices",
    heroImageUrl: "/templates/grocery-honey.jpg",
    visualStyle: "organic",
    categoriesBn: ["খাঁটি মধু", "গাওয়া ঘি", "মসলা", "বাদাম ও খেজুর"],
    categoriesEn: ["Honey", "Pure Ghee", "Spices", "Dates & Nuts"],
    products: [
      { id: "p1", nameBn: "সুন্দরবনের খাঁটি মধু (৫০০ গ্রাম)", nameEn: "Sundarbans Raw Honey (500g)", categoryBn: "খাঁটি মধু", categoryEn: "Honey", price: 680, oldPrice: 790, rating: 4.9, tagBn: "ল্যাব টেস্টেড", tagEn: "Lab Pure", imageUrl: "/templates/grocery-honey.jpg", shape: "jar", tint: "#FEF3C7" },
      { id: "p2", nameBn: "সিরাজগঞ্জের দানাদার গাওয়া ঘি", nameEn: "Artisan Cow Ghee (400g)", categoryBn: "গাওয়া ঘি", categoryEn: "Pure Ghee", price: 720, rating: 4.8, imageUrl: "/templates/grocery-honey.jpg", shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "আজওয়া খেজুর প্রিমিয়াম (১ কেজি)", nameEn: "Premium Ajwa Dates (1kg)", categoryBn: "বাদাম ও খেজুর", categoryEn: "Dates & Nuts", price: 1150, rating: 4.9, shape: "jar", tint: "#DCFCE7" },
      { id: "p4", nameBn: "হলুদ ও মরিচ গুঁড়া কম্বো", nameEn: "Pure Spice Combo Pack", categoryBn: "মসলা", categoryEn: "Spices", price: 450, rating: 4.8, shape: "jar", tint: "#FDE8DF" },
    ],
  },
  gifts: {
    shopNameBn: "উপহার ঘর",
    shopNameEn: "Upohar Ghor",
    taglineBn: "কাস্টম গিফট বক্স ও ক্রাফট",
    taglineEn: "Curated gift hampers & bespoke wrapping",
    heroImageUrl: "/templates/food-cake.jpg",
    visualStyle: "curated",
    categoriesBn: ["গিফট বক্স", "কাস্টম মগ", "হোম ডেকোর", "নোট কার্ড"],
    categoriesEn: ["Hampers", "Custom Mugs", "Decor", "Cards"],
    products: [
      { id: "p1", nameBn: "স্পেশাল সেলিব্রেশন হ্যাম্পার", nameEn: "Signature Celebration Hamper", categoryBn: "গিফট বক্স", categoryEn: "Hampers", price: 1490, oldPrice: 1750, rating: 4.9, tagBn: "নোট কার্ড ফ্রি", tagEn: "Free Card", imageUrl: "/templates/food-cake.jpg", shape: "gift", tint: "#FFEDD5" },
      { id: "p2", nameBn: "মুক্তা ও ক্রাফট গিফট সেট", nameEn: "Gold Keepsake Gift Box", categoryBn: "হোম ডেকোর", categoryEn: "Decor", price: 1250, rating: 4.8, imageUrl: "/templates/jewelry-set.jpg", shape: "gift", tint: "#FEF3C7" },
      { id: "p3", nameBn: "হ্যান্ডপেইন্টেড সিরামিক মগ", nameEn: "Handpainted Ceramic Mug", categoryBn: "কাস্টম মগ", categoryEn: "Custom Mugs", price: 480, rating: 4.7, shape: "gift", tint: "#E0F2FE" },
      { id: "p4", nameBn: "কাস্টম ফটো ফ্রেম সেট", nameEn: "Memory Photo Frame Set", categoryBn: "নোট কার্ড", categoryEn: "Cards", price: 690, rating: 4.8, shape: "gift", tint: "#FCE7F3" },
    ],
  },
};

export function getShopDemoData(shopType: string): ShopDemoData {
  return SHOP_DEMO_DATA[shopType] ?? SHOP_DEMO_DATA.fashion;
}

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
  heroTitleBn: string;
  heroTitleEn: string;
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
    baseTemplateSlug: "footwear-bags",
    labelBn: "জুতা ও ব্যাগ",
    labelEn: "Shoes & Bags",
    sampleShopBn: "ঢাকা স্ট্রাইড",
    sampleShopEn: "Dhaka Stride",
    primary: "#1C1917",
    accent: "#E8590C",
  },
  {
    id: "homedecor",
    baseTemplateSlug: "home-decor",
    labelBn: "হোম ডেকোর ও ফার্নিচার",
    labelEn: "Home Decor",
    sampleShopBn: "আলোয় ঘর",
    sampleShopEn: "Aloy Studio",
    primary: "#1E293B",
    accent: "#D97706",
  },
  {
    id: "watches",
    baseTemplateSlug: "watches-eyewear",
    labelBn: "ঘড়ি ও আইওয়্যার",
    labelEn: "Watches & Eyewear",
    sampleShopBn: "ক্রোনো ঢাকা",
    sampleShopEn: "Chrono Dhaka",
    primary: "#0F172A",
    accent: "#0D9488",
  },
  {
    id: "books",
    baseTemplateSlug: "books-stationery",
    labelBn: "বই ও স্টেশনারি",
    labelEn: "Books & Stationery",
    sampleShopBn: "পাতা ও কলম",
    sampleShopEn: "Pata & Kolom",
    primary: "#121829",
    accent: "#2563EB",
  },
  {
    id: "pharmacy",
    baseTemplateSlug: "pharmacy-wellness",
    labelBn: "হেলথ ও ওয়েলনেস",
    labelEn: "Health & Wellness",
    sampleShopBn: "সুরক্ষা কেয়ার",
    sampleShopEn: "Surokkha Care",
    primary: "#064E3B",
    accent: "#10B981",
  },
  {
    id: "custom",
    baseTemplateSlug: "custom-business",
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
    heroTitleBn: "ঈদ ও প্রতিদিনের স্টাইলিশ কালেকশন",
    heroTitleEn: "Curated Eid & Everyday Lookbook",
    heroImageUrl: "/templates/photos/fashion-hero.jpg",
    visualStyle: "editorial",
    categoriesBn: ["জামদানি শাড়ি", "থ্রি-পিস", "পাঞ্জাবি", "ওড়না"],
    categoriesEn: ["Jamdani", "Three-Piece", "Panjabi", "Dupatta"],
    products: [
      { id: "p1", nameBn: "হ্যান্ডলুম কটন থ্রি-পিস", nameEn: "Embroidered Cotton Kurti Set", categoryBn: "থ্রি-পিস", categoryEn: "Three-Piece", price: 2450, oldPrice: 2800, rating: 4.9, tagBn: "নতুন কালেকশন", tagEn: "New Drop", imageUrl: "/templates/photos/fashion-p1.jpg", shape: "dress", tint: "#FDE8DF" },
      { id: "p2", nameBn: "ইন্ডিয়ান সিল্ক জামদানি", nameEn: "Silk Loom Jamdani", categoryBn: "জামদানি শাড়ি", categoryEn: "Jamdani", price: 3290, oldPrice: 3650, rating: 4.8, tagBn: "বেস্টসেলার", tagEn: "Bestseller", imageUrl: "/templates/photos/fashion-p2.jpg", shape: "dress", tint: "#E2E8F0" },
      { id: "p3", nameBn: "প্রিমিয়াম কটন পাঞ্জাবি", nameEn: "Premium Cotton Panjabi", categoryBn: "পাঞ্জাবি", categoryEn: "Panjabi", price: 1350, rating: 4.7, imageUrl: "/templates/photos/fashion-p3.jpg", shape: "dress", tint: "#FEF3C7" },
      { id: "p4", nameBn: "ব্লক প্রিন্ট ওড়না সেট", nameEn: "Block Print Dupatta", categoryBn: "ওড়না", categoryEn: "Dupatta", price: 790, rating: 4.8, imageUrl: "/templates/photos/fashion-p4.jpg", shape: "dress", tint: "#DCFCE7" },
    ],
  },
  cosmetics: {
    shopNameBn: "সাজঘর বিউটি",
    shopNameEn: "Shajghor Beauty",
    taglineBn: "১০০% অথেনটিক স্কিনকেয়ার",
    taglineEn: "Authentic Korean & botanical skincare",
    heroTitleBn: "অথেনটিক স্কিনকেয়ার, সরাসরি আপনার হাতে",
    heroTitleEn: "100% Authentic Skincare & Glow",
    heroImageUrl: "/templates/photos/cosmetics-hero.jpg",
    visualStyle: "botanical",
    categoriesBn: ["ফেস সিরাম", "সানস্ক্রিন", "ক্লিনজার", "লিপ কেয়ার"],
    categoriesEn: ["Serums", "Sunscreen", "Cleanser", "Lip Care"],
    products: [
      { id: "p1", nameBn: "নিয়াসিনামাইড গ্লো সিরাম", nameEn: "Niacinamide Glow Serum", categoryBn: "ফেস সিরাম", categoryEn: "Serums", price: 950, oldPrice: 1150, rating: 4.9, tagBn: "বেস্টসেলার", tagEn: "Bestseller", imageUrl: "/templates/photos/cosmetics-p1.jpg", shape: "bottle", tint: "#FCE7F3" },
      { id: "p2", nameBn: "হালকা জেল সানস্ক্রিন SPF50", nameEn: "Light Gel Sunscreen SPF50", categoryBn: "সানস্ক্রিন", categoryEn: "Sunscreen", price: 890, rating: 4.8, tagBn: "অথেনটিক", tagEn: "100% Authentic", imageUrl: "/templates/photos/cosmetics-p2.jpg", shape: "bottle", tint: "#E0F2FE" },
      { id: "p3", nameBn: "জেন্টল হাইড্রেটিং ফেসওয়াশ", nameEn: "Gentle Hydrating Cleanser", categoryBn: "ক্লিনজার", categoryEn: "Cleanser", price: 650, rating: 4.7, imageUrl: "/templates/photos/cosmetics-p3.jpg", shape: "bottle", tint: "#E0F2FE" },
      { id: "p4", nameBn: "রোজ লিপ স্লিপিং মাস্ক", nameEn: "Rose Lip Sleeping Mask", categoryBn: "লিপ কেয়ার", categoryEn: "Lip Care", price: 490, rating: 4.9, imageUrl: "/templates/photos/cosmetics-p4.jpg", shape: "bottle", tint: "#FFE4E6" },
    ],
  },
  food: {
    shopNameBn: "তৃপ্তি হোম কিচেন",
    shopNameEn: "Tripti Home Kitchen",
    taglineBn: "তাজা ঘরোয়া কেক ও খাবার",
    taglineEn: "Small-batch baked cakes & pickles",
    heroTitleBn: "ঘরের স্বাদে তাজা কেক ও খাবার",
    heroTitleEn: "Fresh Baked Cakes & Kitchen Classics",
    heroImageUrl: "/templates/photos/food-hero.jpg",
    visualStyle: "warm-cafe",
    categoriesBn: ["হোমমেড কেক", "আচার", "মিষ্টি", "স্ন্যাকস"],
    categoriesEn: ["Cakes", "Pickles", "Sweets", "Snacks"],
    products: [
      { id: "p1", nameBn: "চকলেট ফাজ কেক (১ পাউন্ড)", nameEn: "Dark Chocolate Fudge Cake", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 850, oldPrice: 990, rating: 5.0, tagBn: "সেম-ডে ডেলিভারি", tagEn: "Same-Day", imageUrl: "/templates/photos/food-p1.jpg", shape: "cake", tint: "#FEF3C7" },
      { id: "p2", nameBn: "সুন্দরবনের মধু ও আচার কম্বো", nameEn: "Artisan Pickle & Honey Jar", categoryBn: "আচার", categoryEn: "Pickles", price: 580, rating: 4.9, tagBn: "হোমমেড", tagEn: "Homemade", imageUrl: "/templates/photos/food-p2.jpg", shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "ভ্যানিলা স্পঞ্জ টি-কেক", nameEn: "Vanilla Butter Tea Cake", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 520, rating: 4.8, imageUrl: "/templates/photos/food-p3.jpg", shape: "cake", tint: "#FDE8DF" },
      { id: "p4", nameBn: "ঘিয়ে ভাজা রসমালাই (৫০০ গ্রাম)", nameEn: "Pure Ghee Roshmalai (500g)", categoryBn: "মিষ্টি", categoryEn: "Sweets", price: 460, rating: 4.9, imageUrl: "/templates/photos/food-p4.jpg", shape: "cake", tint: "#DCFCE7" },
    ],
  },
  gadgets: {
    shopNameBn: "টেকপাড়া",
    shopNameEn: "TechPara BD",
    taglineBn: "স্মার্ট গ্যাজেট ও ওয়ারেন্টি",
    taglineEn: "Flagship audio & smart wearables",
    heroTitleBn: "স্মার্ট গ্যাজেট ও অফিশিয়াল ওয়ারেন্টি",
    heroTitleEn: "Official Warranty Smart Gear & Audio",
    heroImageUrl: "/templates/photos/gadgets-hero.jpg",
    visualStyle: "dark-tech",
    categoriesBn: ["ইয়ারবাডস", "স্মার্টওয়াচ", "পাওয়ারব্যাংক", "ক্যাবল"],
    categoriesEn: ["Earbuds", "Watches", "Power Banks", "Cables"],
    products: [
      { id: "p1", nameBn: "ANC ওয়্যারলেস ইয়ারবাডস Pro", nameEn: "ANC Wireless Earbuds Pro", categoryBn: "ইয়ারবাডস", categoryEn: "Earbuds", price: 1850, oldPrice: 2200, rating: 4.9, tagBn: "৬ মাস ওয়ারেন্টি", tagEn: "6m Warranty", imageUrl: "/templates/photos/gadgets-p1.jpg", shape: "earbuds", tint: "#0F172A" },
      { id: "p2", nameBn: "AMOLED কলিং স্মার্টওয়াচ", nameEn: "AMOLED Calling Watch", categoryBn: "স্মার্টওয়াচ", categoryEn: "Watches", price: 2490, oldPrice: 2890, rating: 4.8, tagBn: "ফ্ল্যাশ ডিল", tagEn: "Flash Deal", imageUrl: "/templates/photos/gadgets-p2.jpg", shape: "earbuds", tint: "#1E293B" },
      { id: "p3", nameBn: "২০,০০০mAh ফাস্ট পাওয়ারব্যাংক", nameEn: "20,000mAh Fast Powerbank", categoryBn: "পাওয়ারব্যাংক", categoryEn: "Power Banks", price: 1590, rating: 4.7, imageUrl: "/templates/photos/gadgets-p3.jpg", shape: "earbuds", tint: "#18181B" },
      { id: "p4", nameBn: "ব্রেইডেড টাইপ-সি ফাস্ট ক্যাবল", nameEn: "Braided Type-C 65W Cable", categoryBn: "ক্যাবল", categoryEn: "Cables", price: 350, rating: 4.8, imageUrl: "/templates/photos/gadgets-p4.jpg", shape: "earbuds", tint: "#0F172A" },
    ],
  },
  jewellery: {
    shopNameBn: "নূপুর জুয়েলস",
    shopNameEn: "Nupur Jewels",
    taglineBn: "হাতে গড়া গহনা ও চুড়ি",
    taglineEn: "Handcrafted heritage gold & jhumkas",
    heroTitleBn: "হাতে গড়া গহনার অনন্য সংগ্রহ",
    heroTitleEn: "Handcrafted Bridal & Heritage Jewels",
    heroImageUrl: "/templates/photos/jewellery-hero.jpg",
    visualStyle: "luxury",
    categoriesBn: ["নেকলেস", "কানের দুল", "চুড়ি", "আংটি"],
    categoriesEn: ["Necklaces", "Earrings", "Bangles", "Rings"],
    products: [
      { id: "p1", nameBn: "অ্যান্টিক পার্ল ও গোল্ড চোকার", nameEn: "Heritage Gold & Jhumka Set", categoryBn: "নেকলেস", categoryEn: "Necklaces", price: 1190, oldPrice: 1400, rating: 4.9, tagBn: "হ্যান্ডমেড", tagEn: "Handcrafted", imageUrl: "/templates/photos/jewellery-p1.jpg", shape: "ring", tint: "#1C1917" },
      { id: "p2", nameBn: "মঙ্গলসূত্র ও কানের দুল", nameEn: "Artisan Bridal Earring Pair", categoryBn: "কানের দুল", categoryEn: "Earrings", price: 620, rating: 4.8, imageUrl: "/templates/photos/jewellery-p2.jpg", shape: "ring", tint: "#292524" },
      { id: "p3", nameBn: "গোল্ড-প্লেটেড চুড়ি জোড়া", nameEn: "Gold-Plated Bangles Pair", categoryBn: "চুড়ি", categoryEn: "Bangles", price: 780, rating: 4.8, imageUrl: "/templates/photos/jewellery-p3.jpg", shape: "ring", tint: "#FFEDD5" },
      { id: "p4", nameBn: "মুক্তা ও স্টোন আংটি", nameEn: "Pearl Adjustable Ring", categoryBn: "আংটি", categoryEn: "Rings", price: 320, rating: 4.7, imageUrl: "/templates/photos/jewellery-p4.jpg", shape: "ring", tint: "#FCE7F3" },
    ],
  },
  kids: {
    shopNameBn: "খুকুমণি স্টোর",
    shopNameEn: "Khukumoni Kids",
    taglineBn: "সোনামণিদের পোশাক ও খেলনা",
    taglineEn: "Organic baby toys & nursery crafts",
    heroTitleBn: "সোনামণিদের জন্য নিরাপদ ও আরামদায়ক পণ্য",
    heroTitleEn: "Safe Toys & Soft Baby Essentials",
    heroImageUrl: "/templates/photos/kids-hero.jpg",
    visualStyle: "playful",
    categoriesBn: ["বেবি ড্রেস", "খেলনা", "বই", "গিফট সেট"],
    categoriesEn: ["Baby Wear", "Toys", "Books", "Gift Sets"],
    products: [
      { id: "p1", nameBn: "মন্টেসরি উডেন টয় ও বানি সেট", nameEn: "Montessori Toy & Plush Bunny", categoryBn: "খেলনা", categoryEn: "Toys", price: 950, oldPrice: 1150, rating: 4.9, tagBn: "নিরাপদ ও অরগানিক", tagEn: "Baby Safe", imageUrl: "/templates/photos/kids-p1.jpg", shape: "toy", tint: "#E0F2FE" },
      { id: "p2", nameBn: "১০০% কটন বেবি রোমপার", nameEn: "100% Cotton Romper Set", categoryBn: "বেবি ড্রেস", categoryEn: "Baby Wear", price: 750, rating: 4.8, imageUrl: "/templates/photos/kids-p2.jpg", shape: "dress", tint: "#FEF3C7" },
      { id: "p3", nameBn: "নিউবর্ন গিফট বক্স (৫ পিস)", nameEn: "Newborn 5-Piece Gift Box", categoryBn: "গিফট সেট", categoryEn: "Gift Sets", price: 1290, rating: 4.9, imageUrl: "/templates/photos/kids-p3.jpg", shape: "gift", tint: "#FCE7F3" },
      { id: "p4", nameBn: "সফট অ্যাক্টিভিটি বই", nameEn: "Soft Cloth Story Book", categoryBn: "বই", categoryEn: "Books", price: 390, rating: 4.8, imageUrl: "/templates/photos/kids-p4.jpg", shape: "toy", tint: "#DCFCE7" },
    ],
  },
  grocery: {
    shopNameBn: "সবুজ বাজার",
    shopNameEn: "Sobuj Bazar",
    taglineBn: "খাঁটি ঘি, মধু ও অর্গানিক",
    taglineEn: "Pure Sundarbans honey, ghee & farm spices",
    heroTitleBn: "খাঁটি ঘি, মধু ও নিত্যপ্রয়োজনীয় পণ্য",
    heroTitleEn: "Pure Organic Ghee, Honey & Groceries",
    heroImageUrl: "/templates/photos/grocery-hero.jpg",
    visualStyle: "organic",
    categoriesBn: ["খাঁটি মধু", "গাওয়া ঘি", "মসলা", "বাদাম ও খেজুর"],
    categoriesEn: ["Honey", "Pure Ghee", "Spices", "Dates & Nuts"],
    products: [
      { id: "p1", nameBn: "সুন্দরবনের খাঁটি মধু (৫০০ গ্রাম)", nameEn: "Sundarbans Raw Honey (500g)", categoryBn: "খাঁটি মধু", categoryEn: "Honey", price: 680, oldPrice: 790, rating: 4.9, tagBn: "ল্যাব টেস্টেড", tagEn: "Lab Pure", imageUrl: "/templates/photos/grocery-p1.jpg", shape: "jar", tint: "#FEF3C7" },
      { id: "p2", nameBn: "সিরাজগঞ্জের দানাদার গাওয়া ঘি", nameEn: "Artisan Cow Ghee (400g)", categoryBn: "গাওয়া ঘি", categoryEn: "Pure Ghee", price: 720, rating: 4.8, imageUrl: "/templates/photos/grocery-p2.jpg", shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "আজওয়া খেজুর প্রিমিয়াম (১ কেজি)", nameEn: "Premium Ajwa Dates (1kg)", categoryBn: "বাদাম ও খেজুর", categoryEn: "Dates & Nuts", price: 1150, rating: 4.9, imageUrl: "/templates/photos/grocery-p3.jpg", shape: "jar", tint: "#DCFCE7" },
      { id: "p4", nameBn: "হলুদ ও মরিচ গুঁড়া কম্বো", nameEn: "Pure Spice Combo Pack", categoryBn: "মসলা", categoryEn: "Spices", price: 450, rating: 4.8, imageUrl: "/templates/photos/grocery-p4.jpg", shape: "jar", tint: "#FDE8DF" },
    ],
  },
  gifts: {
    shopNameBn: "উপহার ঘর",
    shopNameEn: "Upohar Ghor",
    taglineBn: "কাস্টম গিফট বক্স ও ক্রাফট",
    taglineEn: "Curated gift hampers & bespoke wrapping",
    heroTitleBn: "প্রিয়জনের জন্য কাস্টম গিফট ও ক্রাফট",
    heroTitleEn: "Bespoke Gift Hampers & Keepsakes",
    heroImageUrl: "/templates/photos/gifts-hero.jpg",
    visualStyle: "curated",
    categoriesBn: ["গিফট বক্স", "কাস্টম মগ", "হোম ডেকোর", "নোট কার্ড"],
    categoriesEn: ["Hampers", "Custom Mugs", "Decor", "Cards"],
    products: [
      { id: "p1", nameBn: "স্পেশাল সেলিব্রেশন হ্যাম্পার", nameEn: "Signature Celebration Hamper", categoryBn: "গিফট বক্স", categoryEn: "Hampers", price: 1490, oldPrice: 1750, rating: 4.9, tagBn: "নোট কার্ড ফ্রি", tagEn: "Free Card", imageUrl: "/templates/photos/gifts-p1.jpg", shape: "gift", tint: "#FFEDD5" },
      { id: "p2", nameBn: "মুক্তা ও ক্রাফট গিফট সেট", nameEn: "Gold Keepsake Gift Box", categoryBn: "হোম ডেকোর", categoryEn: "Decor", price: 1250, rating: 4.8, imageUrl: "/templates/photos/gifts-p2.jpg", shape: "gift", tint: "#FEF3C7" },
      { id: "p3", nameBn: "হ্যান্ডপেইন্টেড সিরামিক মগ", nameEn: "Handpainted Ceramic Mug", categoryBn: "কাস্টম মগ", categoryEn: "Custom Mugs", price: 480, rating: 4.7, imageUrl: "/templates/photos/gifts-p3.jpg", shape: "gift", tint: "#E0F2FE" },
      { id: "p4", nameBn: "কাস্টম ফটো ফ্রেম সেট", nameEn: "Memory Photo Frame Set", categoryBn: "নোট কার্ড", categoryEn: "Cards", price: 690, rating: 4.8, imageUrl: "/templates/photos/gifts-p4.jpg", shape: "gift", tint: "#FCE7F3" },
    ],
  },
  footwear: {
    shopNameBn: "ঢাকা স্ট্রাইড",
    shopNameEn: "Dhaka Stride",
    taglineBn: "প্রিমিয়াম স্নিকার ও লেদার",
    taglineEn: "Urban sneakers & pure leather loafers",
    heroTitleBn: "প্রিমিয়াম লেদার সু ও স্টাইলিশ ব্যাগ",
    heroTitleEn: "Urban Sneakers & Genuine Leather Bags",
    heroImageUrl: "/templates/photos/footwear-hero.jpg",
    visualStyle: "editorial",
    categoriesBn: ["স্নিকার্স", "লেদার লোফার", "ব্যাগপ্যাক", "স্যান্ডেল"],
    categoriesEn: ["Sneakers", "Loafers", "Backpacks", "Sandals"],
    products: [
      { id: "p1", nameBn: "হ্যান্ডক্রাফটেড লেদার লোফার", nameEn: "Handcrafted Leather Loafer", categoryBn: "লেদার লোফার", categoryEn: "Loafers", price: 2290, oldPrice: 2650, rating: 4.9, tagBn: "সাইজ ৪০-৪৪", tagEn: "Sizes 40-44", imageUrl: "/templates/photos/footwear-p1.jpg", shape: "dress", tint: "#FDE8DF" },
      { id: "p2", nameBn: "ক্রসবডি লেদার ব্যাগ", nameEn: "Classic Leather Satchel", categoryBn: "ব্যাগপ্যাক", categoryEn: "Backpacks", price: 1890, rating: 4.8, imageUrl: "/templates/photos/footwear-p2.jpg", shape: "dress", tint: "#E2E8F0" },
      { id: "p3", nameBn: "হোয়াইট কোর্ট স্নিকার্স", nameEn: "Clean Court Sneakers", categoryBn: "স্নিকার্স", categoryEn: "Sneakers", price: 1950, rating: 4.8, imageUrl: "/templates/photos/footwear-p3.jpg", shape: "dress", tint: "#FEF3C7" },
      { id: "p4", nameBn: "মিনিমাল লেদার স্লাইড", nameEn: "Minimal Leather Slide", categoryBn: "স্যান্ডেল", categoryEn: "Sandals", price: 990, rating: 4.7, imageUrl: "/templates/photos/footwear-p4.jpg", shape: "dress", tint: "#DCFCE7" },
    ],
  },
  homedecor: {
    shopNameBn: "আলোয় ঘর",
    shopNameEn: "Aloy Living",
    taglineBn: "হোম ডেকোর ও বেডিং স্টুডিও",
    taglineEn: "Curated bedding, lamps & living craft",
    heroTitleBn: "আপনার ঘরের জন্য আধুনিক ডেকোর ও ফার্নিচার",
    heroTitleEn: "Modern Home Lighting, Linen & Decor",
    heroImageUrl: "/templates/photos/homedecor-hero.jpg",
    visualStyle: "editorial",
    categoriesBn: ["বেডশিট", "ল্যাম্প", "পর্দা", "ওয়াল আর্ট"],
    categoriesEn: ["Bedding", "Lamps", "Curtains", "Wall Art"],
    products: [
      { id: "p1", nameBn: "নর্ডিক উডেন টেবিল ল্যাম্প", nameEn: "Nordic Timber Table Lamp", categoryBn: "ল্যাম্প", categoryEn: "Lamps", price: 1650, oldPrice: 1950, rating: 4.9, tagBn: "নতুন", tagEn: "New In", imageUrl: "/templates/photos/homedecor-p1.jpg", shape: "gift", tint: "#FEF3C7" },
      { id: "p2", nameBn: "৩০০ থ্রেড-কাউন্ট কটন বেডশিট", nameEn: "300TC Percale Bedsheet", categoryBn: "বেডশিট", categoryEn: "Bedding", price: 2150, rating: 4.8, imageUrl: "/templates/photos/homedecor-p2.jpg", shape: "dress", tint: "#E2E8F0" },
      { id: "p3", nameBn: "ব্ল্যাকআউট লিনেন পর্দা", nameEn: "Blackout Linen Curtain", categoryBn: "পর্দা", categoryEn: "Curtains", price: 1350, rating: 4.8, imageUrl: "/templates/photos/homedecor-p3.jpg", shape: "gift", tint: "#DCFCE7" },
      { id: "p4", nameBn: "ক্যানভাস ওয়াল ফ্রেম সেট", nameEn: "Framed Canvas Trio", categoryBn: "ওয়াল আর্ট", categoryEn: "Wall Art", price: 1190, rating: 4.7, imageUrl: "/templates/photos/homedecor-p4.jpg", shape: "gift", tint: "#FCE7F3" },
    ],
  },
  watches: {
    shopNameBn: "ক্রোনো ঢাকা",
    shopNameEn: "Chrono Dhaka",
    taglineBn: "অরিজিনাল ওয়াচ ও আইওয়্যার",
    taglineEn: "Precision watches & polarized eyewear",
    heroTitleBn: "আসল হাতঘড়ি ও প্রিমিয়াম সানগ্লাস কালেকশন",
    heroTitleEn: "Chronograph Watches & Polarized Eyewear",
    heroImageUrl: "/templates/photos/watches-hero.jpg",
    visualStyle: "luxury",
    categoriesBn: ["মেনস ওয়াচ", "লেডিস ওয়াচ", "সানগ্লাস", "স্ট্র্যাপ"],
    categoriesEn: ["Men's Watch", "Women's", "Eyewear", "Straps"],
    products: [
      { id: "p1", nameBn: "ক্রোনোগ্রাফ স্টিল ওয়াচ", nameEn: "Minimal Steel Chronograph", categoryBn: "মেনস ওয়াচ", categoryEn: "Men's Watch", price: 2950, oldPrice: 3400, rating: 4.9, tagBn: "১ বছর ওয়ারেন্টি", tagEn: "1y Warranty", imageUrl: "/templates/photos/watches-p1.jpg", shape: "ring", tint: "#0F172A" },
      { id: "p2", nameBn: "UV400 পোলারাইজড সানগ্লাস", nameEn: "UV400 Classic Polarized", categoryBn: "সানগ্লাস", categoryEn: "Eyewear", price: 1150, rating: 4.8, imageUrl: "/templates/photos/watches-p2.jpg", shape: "ring", tint: "#1E293B" },
      { id: "p3", nameBn: "মেশ গোল্ড লেডিস ওয়াচ", nameEn: "Rose Mesh Dress Watch", categoryBn: "লেডিস ওয়াচ", categoryEn: "Women's", price: 2450, rating: 4.9, imageUrl: "/templates/photos/watches-p3.jpg", shape: "ring", tint: "#FEF3C7" },
      { id: "p4", nameBn: "জেনুইন লেদার স্ট্র্যাপ", nameEn: "Quick-Release Leather Strap", categoryBn: "স্ট্র্যাপ", categoryEn: "Straps", price: 650, rating: 4.7, imageUrl: "/templates/photos/watches-p4.jpg", shape: "ring", tint: "#E2E8F0" },
    ],
  },
  books: {
    shopNameBn: "পাতা ও কলম",
    shopNameEn: "Pata & Kolom",
    taglineBn: "বই, জার্নাল ও স্টেশনারি",
    taglineEn: "Curated books, planners & desk goods",
    heroTitleBn: "সেরা বই, প্ল্যানার ও স্টেশনারি কালেকশন",
    heroTitleEn: "Hardcover Books, Journals & Desk Craft",
    heroImageUrl: "/templates/photos/books-hero.jpg",
    visualStyle: "editorial",
    categoriesBn: ["নতুন বই", "জার্নাল", "প্ল্যানার", "গিফট সেট"],
    categoriesEn: ["Books", "Journals", "Planners", "Gift Sets"],
    products: [
      { id: "p1", nameBn: "বুদ্ধিবৃত্তিক ও প্রবন্ধ সংকলন", nameEn: "Hardcover Essay Edition", categoryBn: "নতুন বই", categoryEn: "Books", price: 480, oldPrice: 580, rating: 4.9, tagBn: "বইমেলা সেরা", tagEn: "Bestseller", imageUrl: "/templates/photos/books-p1.jpg", shape: "gift", tint: "#FEF3C7" },
      { id: "p2", nameBn: "ডেইলি প্রোডাক্টিভিটি প্ল্যানার", nameEn: "Daily Linen Productivity Planner", categoryBn: "প্ল্যানার", categoryEn: "Planners", price: 690, rating: 4.8, imageUrl: "/templates/photos/books-p2.jpg", shape: "gift", tint: "#E0F2FE" },
      { id: "p3", nameBn: "রাইটিং জার্নাল ও কলম সেট", nameEn: "Fountain Ink Journal Set", categoryBn: "জার্নাল", categoryEn: "Journals", price: 850, rating: 4.9, imageUrl: "/templates/photos/books-p3.jpg", shape: "gift", tint: "#FCE7F3" },
      { id: "p4", nameBn: "রিডার গিফট বুকমার্ক কম্বো", nameEn: "Brass Bookmark Trio", categoryBn: "গিফট সেট", categoryEn: "Gift Sets", price: 320, rating: 4.8, imageUrl: "/templates/photos/books-p4.jpg", shape: "gift", tint: "#DCFCE7" },
    ],
  },
  pharmacy: {
    shopNameBn: "সুরক্ষা ফার্মা",
    shopNameEn: "Surokkha Care",
    taglineBn: "অথেনটিক মেডিসিন ও ওয়েলনেস",
    taglineEn: "Trusted pharmacy, vitamins & care",
    heroTitleBn: "বিশ্বস্ত হেলথকেয়ার ও ওয়েলনেস প্রোডাক্ট",
    heroTitleEn: "Trusted Pharmacy, Vitamins & Daily Care",
    heroImageUrl: "/templates/photos/pharmacy-hero.jpg",
    visualStyle: "botanical",
    categoriesBn: ["ভিটামিন", "মেডিকেল ডিভাইস", "বেবি কেয়ার", "ডায়াবেটিক কেয়ার"],
    categoriesEn: ["Vitamins", "Devices", "Baby Care", "Wellness"],
    products: [
      { id: "p1", nameBn: "ভিটামিন সি + জিংক সাপ্লিমেন্ট", nameEn: "Immune Support Vitamin C+Zinc", categoryBn: "ভিটামিন", categoryEn: "Vitamins", price: 780, oldPrice: 920, rating: 4.9, tagBn: "ভেরিফাইড", tagEn: "DGDA Verified", imageUrl: "/templates/photos/pharmacy-p1.jpg", shape: "bottle", tint: "#DCFCE7" },
      { id: "p2", nameBn: "ডিজিটাল ব্লাড প্রেসার মনিটর", nameEn: "Digital BP Monitor", categoryBn: "মেডিকেল ডিভাইস", categoryEn: "Devices", price: 2450, rating: 4.8, imageUrl: "/templates/photos/pharmacy-p2.jpg", shape: "bottle", tint: "#E0F2FE" },
      { id: "p3", nameBn: "সুগার-ফ্রি হার্বাল টি", nameEn: "Herbal Glucose Support Tea", categoryBn: "ডায়াবেটিক কেয়ার", categoryEn: "Wellness", price: 540, rating: 4.8, imageUrl: "/templates/photos/pharmacy-p3.jpg", shape: "jar", tint: "#FEF3C7" },
      { id: "p4", nameBn: "অরগানিক বেবি লোশন", nameEn: "Sensitive Baby Barrier Cream", categoryBn: "বেবি কেয়ার", categoryEn: "Baby Care", price: 620, rating: 4.9, imageUrl: "/templates/photos/pharmacy-p4.jpg", shape: "bottle", tint: "#FCE7F3" },
    ],
  },
  custom: {
    shopNameBn: "আপনার ব্র্যান্ড স্টোর",
    shopNameEn: "Your Brand BD",
    taglineBn: "যেকোনো পণ্যের নিজস্ব অনলাইন শপ",
    taglineEn: "Flexible custom store for any business",
    heroTitleBn: "আপনার ব্র্যান্ডের নিজস্ব ডিজিটাল স্টোর",
    heroTitleEn: "Custom Multi-Purpose Storefront Studio",
    heroImageUrl: "/templates/photos/custom-hero.jpg",
    visualStyle: "editorial",
    categoriesBn: ["জনপ্রিয় পণ্য", "নতুন কালেকশন", "কম্বো অফার", "সার্ভিস"],
    categoriesEn: ["Featured", "New Arrivals", "Bundles", "Services"],
    products: [
      { id: "p1", nameBn: "সিগনেচার স্টার্টার প্রোডাক্ট", nameEn: "Signature Flagship Item", categoryBn: "জনপ্রিয় পণ্য", categoryEn: "Featured", price: 1490, oldPrice: 1790, rating: 4.9, tagBn: "বেস্টসেলার", tagEn: "Top Pick", imageUrl: "/templates/photos/custom-p1.jpg", shape: "gift", tint: "#FDE8DF" },
      { id: "p2", nameBn: "কাস্টম বান্ডেল প্যাকেজ", nameEn: "Curated Value Bundle", categoryBn: "কম্বো অফার", categoryEn: "Bundles", price: 2290, rating: 4.8, imageUrl: "/templates/photos/custom-p2.jpg", shape: "gift", tint: "#FEF3C7" },
      { id: "p3", nameBn: "প্রিমিয়াম মেম্বারশিপ প্যাক", nameEn: "Premium Service Pack", categoryBn: "সার্ভিস", categoryEn: "Services", price: 990, rating: 4.8, imageUrl: "/templates/photos/custom-p3.jpg", shape: "gift", tint: "#E0F2FE" },
      { id: "p4", nameBn: "গিফট ভাউচার ও কাস্টম অর্ডার", nameEn: "Gift Card & Custom Request", categoryBn: "নতুন কালেকশন", categoryEn: "New Arrivals", price: 500, rating: 4.9, imageUrl: "/templates/photos/custom-p4.jpg", shape: "gift", tint: "#DCFCE7" },
    ],
  },
};

export function getShopDemoData(shopType: string): ShopDemoData {
  return SHOP_DEMO_DATA[shopType] ?? SHOP_DEMO_DATA.fashion;
}

export interface DemoProduct {
  id: string;
  nameBn: string;
  nameEn: string;
  categoryBn: string;
  categoryEn: string;
  price: number;
  oldPrice?: number;
  tagBn?: string;
  tagEn?: string;
  shape: "dress" | "bottle" | "cake" | "earbuds" | "ring" | "toy" | "jar" | "gift";
  tint: string;
}

export interface ShopDemoData {
  shopNameBn: string;
  shopNameEn: string;
  taglineBn: string;
  taglineEn: string;
  categoriesBn: string[];
  categoriesEn: string[];
  products: DemoProduct[];
}

export const SHOP_DEMO_DATA: Record<string, ShopDemoData> = {
  fashion: {
    shopNameBn: "মেঘলা বুটিক",
    shopNameEn: "Meghla Boutique",
    taglineBn: "দেশি তাঁত ও ফ্যাশন কালেকশন",
    taglineEn: "Handpicked sarees & modest wear",
    categoriesBn: ["জামদানি শাড়ি", "থ্রি-পিস", "পাঞ্জাবি", "ওড়না"],
    categoriesEn: ["Jamdani", "Three-Piece", "Panjabi", "Dupatta"],
    products: [
      { id: "p1", nameBn: "হ্যান্ডলুম কটন জামদানি", nameEn: "Handloom Cotton Jamdani", categoryBn: "জামদানি শাড়ি", categoryEn: "Jamdani", price: 2450, oldPrice: 2800, tagBn: "জনপ্রিয়", tagEn: "Popular", shape: "dress", tint: "#FDE8DF" },
      { id: "p2", nameBn: "ইন্ডিয়ান কটন থ্রি-পিস", nameEn: "Cotton Embroidered Set", categoryBn: "থ্রি-পিস", categoryEn: "Three-Piece", price: 1690, shape: "dress", tint: "#E2E8F0" },
      { id: "p3", nameBn: "প্রিমিয়াম কটন পাঞ্জাবি", nameEn: "Premium Cotton Panjabi", categoryBn: "পাঞ্জাবি", categoryEn: "Panjabi", price: 1350, shape: "dress", tint: "#FEF3C7" },
      { id: "p4", nameBn: "ব্লক প্রিন্ট ওড়না সেট", nameEn: "Block Print Dupatta", categoryBn: "ওড়না", categoryEn: "Dupatta", price: 790, shape: "dress", tint: "#DCFCE7" },
    ],
  },
  cosmetics: {
    shopNameBn: "সাজঘর বিউটি",
    shopNameEn: "Shajghor Beauty",
    taglineBn: "১০০% অথেনটিক স্কিনকেয়ার",
    taglineEn: "100% authentic Korean & organic care",
    categoriesBn: ["ফেস সিরাম", "সানস্ক্রিন", "ক্লিনজার", "লিপ কেয়ার"],
    categoriesEn: ["Serums", "Sunscreen", "Cleanser", "Lip Care"],
    products: [
      { id: "p1", nameBn: "নিয়াসিনামাইড গ্লো সিরাম", nameEn: "Niacinamide Glow Serum", categoryBn: "ফেস সিরাম", categoryEn: "Serums", price: 950, oldPrice: 1150, tagBn: "বেস্টসেলার", tagEn: "Bestseller", shape: "bottle", tint: "#FCE7F3" },
      { id: "p2", nameBn: "হালকা জেল সানস্ক্রিন SPF50", nameEn: "Light Gel Sunscreen SPF50", categoryBn: "সানস্ক্রিন", categoryEn: "Sunscreen", price: 890, shape: "bottle", tint: "#FEF3C7" },
      { id: "p3", nameBn: "জেন্টল হাইড্রেটিং ফেসওয়াশ", nameEn: "Gentle Hydrating Cleanser", categoryBn: "ক্লিনজার", categoryEn: "Cleanser", price: 650, shape: "bottle", tint: "#E0F2FE" },
      { id: "p4", nameBn: "রোজ লিপ স্লিপিং মাস্ক", nameEn: "Rose Lip Sleeping Mask", categoryBn: "লিপ কেয়ার", categoryEn: "Lip Care", price: 490, shape: "bottle", tint: "#FFE4E6" },
    ],
  },
  food: {
    shopNameBn: "তৃপ্তি হোম কিচেন",
    shopNameEn: "Tripti Home Kitchen",
    taglineBn: "তাজা ঘরোয়া কেক ও খাবার",
    taglineEn: "Freshly baked cakes & pickles",
    categoriesBn: ["হোমমেড কেক", "আচার", "মিষ্টি", "স্ন্যাকস"],
    categoriesEn: ["Cakes", "Pickles", "Sweets", "Snacks"],
    products: [
      { id: "p1", nameBn: "চকলেট ফাজ কেক (১ পাউন্ড)", nameEn: "Chocolate Fudge Cake (1 lb)", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 850, tagBn: "ফ্রেশ", tagEn: "Fresh", shape: "cake", tint: "#FEF3C7" },
      { id: "p2", nameBn: "জলপাই-তেঁতুলের স্পেশাল আচার", nameEn: "Spiced Olive & Tamarind Pickle", categoryBn: "আচার", categoryEn: "Pickles", price: 380, shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "ভ্যানিলা স্পঞ্জ টি-কেক", nameEn: "Vanilla Butter Tea Cake", categoryBn: "হোমমেড কেক", categoryEn: "Cakes", price: 520, shape: "cake", tint: "#FDE8DF" },
      { id: "p4", nameBn: "ঘিয়ে ভাজা রসমালাই (৫০০ গ্রাম)", nameEn: "Pure Ghee Roshmalai (500g)", categoryBn: "মিষ্টি", categoryEn: "Sweets", price: 460, shape: "cake", tint: "#DCFCE7" },
    ],
  },
  gadgets: {
    shopNameBn: "টেকপাড়া",
    shopNameEn: "TechPara BD",
    taglineBn: "স্মার্ট গ্যাজেট ও ওয়ারেন্টি",
    taglineEn: "Genuine gadgets with warranty",
    categoriesBn: ["ইয়ারবাডস", "স্মার্টওয়াচ", "পাওয়ারব্যাংক", "ক্যাবল"],
    categoriesEn: ["Earbuds", "Watches", "Power Banks", "Cables"],
    products: [
      { id: "p1", nameBn: "ANC ওয়্যারলেস ইয়ারবাডস Pro", nameEn: "ANC Wireless Earbuds Pro", categoryBn: "ইয়ারবাডস", categoryEn: "Earbuds", price: 1850, oldPrice: 2200, tagBn: "৬ মাস ওয়ারেন্টি", tagEn: "6m Warranty", shape: "earbuds", tint: "#E2E8F0" },
      { id: "p2", nameBn: "AMOLED কলিং স্মার্টওয়াচ", nameEn: "AMOLED Calling Watch", categoryBn: "স্মার্টওয়াচ", categoryEn: "Watches", price: 2490, shape: "earbuds", tint: "#DBEAFE" },
      { id: "p3", nameBn: "২০,০০০mAh ফাস্ট পাওয়ারব্যাংক", nameEn: "20,000mAh Fast Powerbank", categoryBn: "পাওয়ারব্যাংক", categoryEn: "Power Banks", price: 1590, shape: "earbuds", tint: "#F1F5F9" },
      { id: "p4", nameBn: "ব্রেইডেড টাইপ-সি ফাস্ট ক্যাবল", nameEn: "Braided Type-C 65W Cable", categoryBn: "ক্যাবল", categoryEn: "Cables", price: 350, shape: "earbuds", tint: "#FFEDD5" },
    ],
  },
  jewellery: {
    shopNameBn: "নূপুর জুয়েলস",
    shopNameEn: "Nupur Jewels",
    taglineBn: "হাতে গড়া গহনা ও চুড়ি",
    taglineEn: "Handcrafted oxidized & pearl sets",
    categoriesBn: ["নেকলেস", "কানের দুল", "চুড়ি", "আংটি"],
    categoriesEn: ["Necklaces", "Earrings", "Bangles", "Rings"],
    products: [
      { id: "p1", nameBn: "অ্যান্টিক পার্ল চোকার সেট", nameEn: "Antique Pearl Choker Set", categoryBn: "নেকলেস", categoryEn: "Necklaces", price: 1190, oldPrice: 1400, tagBn: "হ্যান্ডমেড", tagEn: "Handmade", shape: "ring", tint: "#FEF3C7" },
      { id: "p2", nameBn: "অক্সিডাইজড ঝুমকা", nameEn: "Oxidized Silver Jhumka", categoryBn: "কানের দুল", categoryEn: "Earrings", price: 420, shape: "ring", tint: "#F3E8FF" },
      { id: "p3", nameBn: "গোল্ড-প্লেটেড চুড়ি জোড়া", nameEn: "Gold-Plated Bangles Pair", categoryBn: "চুড়ি", categoryEn: "Bangles", price: 780, shape: "ring", tint: "#FFEDD5" },
      { id: "p4", nameBn: "মুক্তা ও স্টোন আংটি", nameEn: "Pearl Adjustable Ring", categoryBn: "আংটি", categoryEn: "Rings", price: 320, shape: "ring", tint: "#FCE7F3" },
    ],
  },
  kids: {
    shopNameBn: "খুকুমণি স্টোর",
    shopNameEn: "Khukumoni Kids",
    taglineBn: "সোনামণিদের পোশাক ও খেলনা",
    taglineEn: "Soft cotton wear & wooden toys",
    categoriesBn: ["বেবি ড্রেস", "খেলনা", "বই", "গিফট সেট"],
    categoriesEn: ["Baby Wear", "Toys", "Books", "Gift Sets"],
    products: [
      { id: "p1", nameBn: "১০০% কটন বেবি রোমপার সেট", nameEn: "100% Cotton Romper Set", categoryBn: "বেবি ড্রেস", categoryEn: "Baby Wear", price: 750, tagBn: "নরম কটন", tagEn: "Soft Cotton", shape: "toy", tint: "#E0F2FE" },
      { id: "p2", nameBn: "কাঠের লার্নিং পাজল", nameEn: "Wooden Learning Puzzle", categoryBn: "খেলনা", categoryEn: "Toys", price: 540, shape: "toy", tint: "#FEF3C7" },
      { id: "p3", nameBn: "নিউবর্ন গিফট বক্স (৫ পিস)", nameEn: "Newborn 5-Piece Gift Box", categoryBn: "গিফট সেট", categoryEn: "Gift Sets", price: 1290, shape: "gift", tint: "#FCE7F3" },
      { id: "p4", nameBn: "সফট অ্যাক্টিভিটি বই", nameEn: "Soft Cloth Story Book", categoryBn: "বই", categoryEn: "Books", price: 390, shape: "toy", tint: "#DCFCE7" },
    ],
  },
  grocery: {
    shopNameBn: "সবুজ বাজার",
    shopNameEn: "Sobuj Bazar",
    taglineBn: "খাঁটি ঘি, মধু ও অর্গানিক",
    taglineEn: "Pure ghee, Sundarban honey & spices",
    categoriesBn: ["খাঁটি মধু", "গাওয়া ঘি", "মসলা", "বাদাম ও খেজুর"],
    categoriesEn: ["Honey", "Pure Ghee", "Spices", "Dates & Nuts"],
    products: [
      { id: "p1", nameBn: "সুন্দরবনের খাঁটি মধু (৫০০ গ্রাম)", nameEn: "Sundarban Raw Honey (500g)", categoryBn: "খাঁটি মধু", categoryEn: "Honey", price: 680, tagBn: "ল্যাব টেস্টেড", tagEn: "Pure", shape: "jar", tint: "#FEF3C7" },
      { id: "p2", nameBn: "সিরাজগঞ্জের দানাদার গাওয়া ঘি", nameEn: "Artisan Cow Ghee (400g)", categoryBn: "গাওয়া ঘি", categoryEn: "Pure Ghee", price: 720, shape: "jar", tint: "#FFEDD5" },
      { id: "p3", nameBn: "আজওয়া খেজুর প্রিমিয়াম (১ কেজি)", nameEn: "Premium Ajwa Dates (1kg)", categoryBn: "বাদাম ও খেজুর", categoryEn: "Dates & Nuts", price: 1150, shape: "jar", tint: "#DCFCE7" },
      { id: "p4", nameBn: "হলুদ ও মরিচ গুঁড়া কম্বো", nameEn: "Pure Spice Combo Pack", categoryBn: "মসলা", categoryEn: "Spices", price: 450, shape: "jar", tint: "#FDE8DF" },
    ],
  },
  gifts: {
    shopNameBn: "উপহার ঘর",
    shopNameEn: "Upohar Ghor",
    taglineBn: "কাস্টম গিফট বক্স ও ক্রাফট",
    taglineEn: "Curated gift hampers & crafts",
    categoriesBn: ["গিফট বক্স", "কাস্টম মগ", "হোম ডেকোর", "নোট কার্ড"],
    categoriesEn: ["Hampers", "Custom Mugs", "Decor", "Cards"],
    products: [
      { id: "p1", nameBn: "স্পেশাল বার্থডে গিফট হ্যাম্পার", nameEn: "Signature Birthday Hamper", categoryBn: "গিফট বক্স", categoryEn: "Hampers", price: 1490, oldPrice: 1750, tagBn: "নোট কার্ড ফ্রি", tagEn: "Free Card", shape: "gift", tint: "#FFEDD5" },
      { id: "p2", nameBn: "হ্যান্ডপেইন্টেড সিরামিক মগ", nameEn: "Handpainted Ceramic Mug", categoryBn: "কাস্টম মগ", categoryEn: "Custom Mugs", price: 480, shape: "gift", tint: "#E0F2FE" },
      { id: "p3", nameBn: "বাঁশ ও বেতের টেবিল ল্যাম্প", nameEn: "Woven Bamboo Table Lamp", categoryBn: "হোম ডেকোর", categoryEn: "Decor", price: 1250, shape: "gift", tint: "#FEF3C7" },
      { id: "p4", nameBn: "কাস্টম ফটো ফ্রেম সেট", nameEn: "Memory Photo Frame Set", categoryBn: "নোট কার্ড", categoryEn: "Cards", price: 690, shape: "gift", tint: "#FCE7F3" },
    ],
  },
};

export function getShopDemoData(shopType: string): ShopDemoData {
  return SHOP_DEMO_DATA[shopType] ?? SHOP_DEMO_DATA.fashion;
}

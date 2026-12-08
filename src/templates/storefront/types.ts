import type { Locale } from "@/i18n";

export type SFLayout =
  | "editorial"
  | "botanical"
  | "warm"
  | "tech"
  | "luxury"
  | "playful"
  | "organic"
  | "curated"
  | "street"
  | "clinic";

export type SFPage = "home" | "shop" | "product" | "cart";

export interface SFProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  tag?: string;
  img?: string;
  tint: string;
}

export interface SFData {
  layout: SFLayout;
  locale: Locale;
  isPhone: boolean;
  shopName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImg?: string;
  logoUrl?: string;
  primary: string;
  accent: string;
  categories: string[];
  products: SFProduct[];
  sections: string[];
  aboutText: string;
}

export interface SFActions {
  page: SFPage;
  go: (page: SFPage, productId?: string) => void;
  addToCart: (id: string) => void;
  cartCount: number;
}

/** Map a shop type (niche) to its storefront layout. */
export function layoutForShopType(shopType: string): SFLayout {
  switch (shopType) {
    case "fashion":
    case "homedecor":
      return "editorial";
    case "cosmetics":
      return "botanical";
    case "food":
      return "warm";
    case "gadgets":
      return "tech";
    case "jewellery":
    case "watches":
      return "luxury";
    case "kids":
    case "books":
      return "playful";
    case "grocery":
      return "organic";
    case "gifts":
      return "curated";
    case "footwear":
      return "street";
    case "pharmacy":
      return "clinic";
    default:
      return "editorial";
  }
}

export interface SFTheme {
  /** page background */
  bg: string;
  /** surface (cards) */
  surface: string;
  text: string;
  muted: string;
  border: string;
  /** font family css for headings */
  display: string;
  /** font family css for body */
  body: string;
  radius: string;
  /** button radius */
  btnRadius: string;
  dark: boolean;
  headingCase?: "upper" | "normal";
  headingWeight: number;
}

const SERIF = "var(--font-instrument-serif), var(--font-tiro-bangla), serif";
const GROTESK = "var(--font-space-grotesk), var(--font-hind-siliguri), sans-serif";
const MANROPE = "var(--font-manrope), var(--font-hind-siliguri), sans-serif";
const MONO = "var(--font-jetbrains-mono), var(--font-hind-siliguri), monospace";
const BN_SANS = "var(--font-noto-bengali), var(--font-hind-siliguri), sans-serif";

export function themeFor(layout: SFLayout): SFTheme {
  switch (layout) {
    case "editorial":
      return { bg: "#F6F1EA", surface: "#FFFFFF", text: "#1E1A16", muted: "#776D63", border: "#E4DACD", display: SERIF, body: MANROPE, radius: "0px", btnRadius: "0px", dark: false, headingWeight: 400 };
    case "botanical":
      return { bg: "#FBF6F4", surface: "#FFFFFF", text: "#2A2523", muted: "#8A7E79", border: "#F0E3DE", display: BN_SANS, body: MANROPE, radius: "28px", btnRadius: "999px", dark: false, headingWeight: 600 };
    case "warm":
      return { bg: "#FFF8EE", surface: "#FFFFFF", text: "#3A2414", muted: "#8C6E58", border: "#F1DFC8", display: SERIF, body: MANROPE, radius: "18px", btnRadius: "14px", dark: false, headingWeight: 400 };
    case "tech":
      return { bg: "#07090F", surface: "#10141F", text: "#F1F5F9", muted: "#8B95A7", border: "#1E2433", display: GROTESK, body: GROTESK, radius: "14px", btnRadius: "10px", dark: true, headingWeight: 700 };
    case "luxury":
      return { bg: "#0D0C0A", surface: "#16140F", text: "#F3EBDD", muted: "#A3998A", border: "#2A261E", display: SERIF, body: MANROPE, radius: "0px", btnRadius: "0px", dark: true, headingCase: "upper", headingWeight: 400 };
    case "playful":
      return { bg: "#FFFBF2", surface: "#FFFFFF", text: "#1F2547", muted: "#646B8F", border: "#ECE6F7", display: BN_SANS, body: BN_SANS, radius: "26px", btnRadius: "999px", dark: false, headingWeight: 800 };
    case "organic":
      return { bg: "#F4F7F1", surface: "#FFFFFF", text: "#16281B", muted: "#5F7364", border: "#DCE6D7", display: BN_SANS, body: MANROPE, radius: "14px", btnRadius: "10px", dark: false, headingWeight: 700 };
    case "curated":
      return { bg: "#FBF7FF", surface: "#FFFFFF", text: "#2B1740", muted: "#7E6B92", border: "#EDE2F7", display: SERIF, body: MANROPE, radius: "22px", btnRadius: "999px", dark: false, headingWeight: 400 };
    case "street":
      return { bg: "#F2F2EF", surface: "#FFFFFF", text: "#0B0B0B", muted: "#5D5D5A", border: "#DADAD5", display: GROTESK, body: GROTESK, radius: "4px", btnRadius: "4px", dark: false, headingCase: "upper", headingWeight: 700 };
    case "clinic":
      return { bg: "#F5F9FC", surface: "#FFFFFF", text: "#0E2A3B", muted: "#5B7383", border: "#DDE8EF", display: MANROPE, body: MANROPE, radius: "16px", btnRadius: "12px", dark: false, headingWeight: 800 };
  }
}

export { MONO, SERIF, GROTESK, MANROPE, BN_SANS };

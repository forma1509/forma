import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import {
  Anek_Bangla,
  Bricolage_Grotesque,
  Hind_Siliguri,
  Noto_Sans_Bengali,
  Outfit,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { LanguageProvider } from "@/components/layout/LanguageProvider";
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE } from "@/i18n";
import { getPublicEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/lib/settings";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-anek-bangla",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121829",
};

export async function generateMetadata(): Promise<Metadata> {
  const { siteUrl } = getPublicEnv();
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const { settings } = await getPublicSiteSettings();

  const title = locale === "bn" ? settings.seoTitleBn : settings.seoTitleEn;
  const description = locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings.businessName}`,
    },
    description,
    icons: {
      icon: [
        { url: settings.faviconUrl || "/favicon/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon/favicon-16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: "/favicon/apple-touch-icon.png",
    },
    openGraph: {
      type: "website",
      siteName: settings.businessName,
      title,
      description,
      images: [{ url: "/og-image.png", width: 1600, height: 1200, alt: settings.businessName }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [cookieStore, { settings }] = await Promise.all([
    cookies(),
    getPublicSiteSettings(),
  ]);
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const initialLocale = isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const fontVars =
    settings.fontPreset === "tech"
      ? {
          "--font-active-display": "var(--font-outfit)",
          "--font-active-body": "var(--font-noto-bengali)",
        }
      : settings.fontPreset === "classic"
        ? {
            "--font-active-display": "var(--font-plus-jakarta)",
            "--font-active-body": "var(--font-hind-siliguri)",
          }
        : {
            "--font-active-display": "var(--font-bricolage)",
            "--font-active-body": "var(--font-anek-bangla)",
          };

  const themeStyle = {
    "--forma-ink": settings.inkColor,
    "--forma-orange": settings.primaryColor,
    "--forma-paper": settings.paperColor,
    ...fontVars,
  } as React.CSSProperties;

  return (
    <html
      lang={initialLocale}
      style={themeStyle}
      className={`${bricolage.variable} ${anekBangla.variable} ${outfit.variable} ${notoBengali.variable} ${plusJakarta.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LanguageProvider initialLocale={initialLocale}>{children}</LanguageProvider>
      </body>
    </html>
  );
}

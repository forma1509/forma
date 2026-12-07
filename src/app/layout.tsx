import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import {
  DM_Sans,
  Hind_Siliguri,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_Bengali,
  Space_Grotesk,
  Syne,
  Tiro_Bangla,
} from "next/font/google";
import { LanguageProvider } from "@/components/layout/LanguageProvider";
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE } from "@/i18n";
import { getPublicEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/lib/settings";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const tiroBangla = Tiro_Bangla({
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-tiro-bangla",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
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
          "--font-active-display": "var(--font-space-grotesk)",
          "--font-active-body": "var(--font-dm-sans), var(--font-noto-bengali)",
          "--font-active-serif": "var(--font-instrument-serif)",
          "--font-active-mono": "var(--font-jetbrains-mono)",
        }
      : settings.fontPreset === "classic"
        ? {
            "--font-active-display": "var(--font-instrument-serif), var(--font-tiro-bangla)",
            "--font-active-body": "var(--font-dm-sans), var(--font-hind-siliguri)",
            "--font-active-serif": "var(--font-instrument-serif)",
            "--font-active-mono": "var(--font-jetbrains-mono)",
          }
        : {
            "--font-active-display": "var(--font-syne)",
            "--font-active-body": "var(--font-dm-sans), var(--font-hind-siliguri)",
            "--font-active-serif": "var(--font-instrument-serif)",
            "--font-active-mono": "var(--font-jetbrains-mono)",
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
      className={`${syne.variable} ${instrumentSerif.variable} ${dmSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${hindSiliguri.variable} ${tiroBangla.variable} ${notoBengali.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LanguageProvider initialLocale={initialLocale}>{children}</LanguageProvider>
      </body>
    </html>
  );
}

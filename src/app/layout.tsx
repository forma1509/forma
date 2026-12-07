import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import { LanguageProvider } from "@/components/layout/LanguageProvider";
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE } from "@/i18n";
import { getPublicEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/lib/settings";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-latin",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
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
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const initialLocale = isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  return (
    <html lang={initialLocale} className={`${plusJakarta.variable} ${hindSiliguri.variable}`}>
      <body className="min-h-screen antialiased">
        <LanguageProvider initialLocale={initialLocale}>{children}</LanguageProvider>
      </body>
    </html>
  );
}

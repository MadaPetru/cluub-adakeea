import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { isLoyaltyQrEnabled } from "@/lib/features";
import { SITE_DESCRIPTION_RO, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "optional",
  preload: false,
  weight: ["600", "700"],
  adjustFontFallback: true,
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "optional",
  preload: false,
  weight: ["500", "600", "700"],
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: "#143528",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Hidișelu de Jos`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION_RO,
  applicationName: SITE_NAME,
  keywords: [
    "Adakeea Grill",
    "Club Adakeea",
    "Hidișelu de Jos",
    "DN76 4",
    "restaurant Bihor",
    "restaurant Oradea împrejurimi",
    "meniul zilei",
    "grill",
    "evenimente restaurant",
    "meciuri la TV",
    "loialitate",
    "rewards",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "restaurant",
  alternates: {
    canonical: "/",
    languages: {
      "ro-RO": "/",
      "en": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} · Grill & loyalty`,
    description: SITE_DESCRIPTION_RO,
    images: [
      {
        url: "/brand/adakeea-logo.jpg",
        width: 512,
        height: 512,
        alt: "Adakeea Grill",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${SITE_NAME} · Grill & loyalty`,
    description: SITE_DESCRIPTION_RO,
    images: ["/brand/adakeea-logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/brand/favicon-32.png"],
  },
  manifest: "/site.webmanifest",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const loyaltyQr = await isLoyaltyQrEnabled();

  return (
    <html lang="ro" data-scroll-behavior="smooth">
      <body className={`${fraunces.variable} ${manrope.variable} antialiased`}>
        <Providers initialLoyaltyQr={loyaltyQr}>
          <div className="shell">
            {children}
            <SiteFooter />
          </div>
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}

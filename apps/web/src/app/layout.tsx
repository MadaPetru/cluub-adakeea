import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Adakeea Grill · Club Adakeea",
  description: "Adakeea Grill — meniul zilei, locație, și Club Adakeea loyalty.",
  icons: { icon: "/brand/adakeea-logo.jpg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro">
      <body className={`${fraunces.variable} ${manrope.variable} flex min-h-screen flex-col antialiased`}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            {children}
            <SiteFooter />
          </div>
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}

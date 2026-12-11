import type { Metadata } from "next";
import { ClubPageContent } from "@/components/ClubPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Card loialitate",
  description:
    "Cardul de loialitate Adakeea Grill — arată QR-ul la casă și acumulează puncte pentru recompense.",
  alternates: { canonical: "/club" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Card loialitate · Adakeea Grill",
    description: "Puncte și recompense la Adakeea Grill din Hidișelu de Jos.",
    url: absoluteUrl("/club"),
  },
};

export default function ClubPage() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <ClubPageContent />
      </main>
    </div>
  );
}

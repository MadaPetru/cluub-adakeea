import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClubPageContent } from "@/components/ClubPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { isLoyaltyQrEnabled } from "@/lib/features";
import { absoluteUrl } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const enabled = await isLoyaltyQrEnabled();
  if (!enabled) {
    return {
      title: "Card loialitate",
      robots: { index: false, follow: false },
    };
  }
  return {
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
}

export default async function ClubPage() {
  if (!(await isLoyaltyQrEnabled())) {
    redirect("/menu");
  }

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <ClubPageContent />
      </main>
    </div>
  );
}

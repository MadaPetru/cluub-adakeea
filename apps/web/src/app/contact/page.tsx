import type { Metadata } from "next";
import { ContactPageContent } from "@/components/ContactPageContent";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { REVALIDATE_PUBLIC, absoluteUrl, restaurantJsonLd } from "@/lib/seo";

export const revalidate = REVALIDATE_PUBLIC;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Adakeea Grill — DN76 4, Hidișelu de Jos, Bihor. Telefon, WhatsApp, hartă și formular de contact.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact · Adakeea Grill",
    description: "Locație DN76 4 Hidișelu de Jos — telefon, WhatsApp și hartă.",
    url: absoluteUrl("/contact"),
    type: "website",
  },
};

export default async function ContactPage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });

  return (
    <div className="page">
      <JsonLd data={restaurantJsonLd(restaurant)} />
      <SiteHeader />
      <main className="section">
        <ContactPageContent restaurant={restaurant} />
      </main>
    </div>
  );
}

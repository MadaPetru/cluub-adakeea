import type { Metadata } from "next";
import { ContactPageContent } from "@/components/ContactPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Adakeea Grill — DN76 4, Hidișelu de Jos. Telefon, WhatsApp, hartă și formular de contact.",
};

export default async function ContactPage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <ContactPageContent restaurant={restaurant} />
      </main>
    </div>
  );
}

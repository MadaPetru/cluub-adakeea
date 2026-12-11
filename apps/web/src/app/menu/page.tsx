import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { MenuPageContent } from "@/components/MenuPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { menuDetailInclude } from "@/lib/menu-include";
import { REVALIDATE_PUBLIC, absoluteUrl, menuJsonLd } from "@/lib/seo";

export const revalidate = REVALIDATE_PUBLIC;

export const metadata: Metadata = {
  title: "Meniul zilei",
  description:
    "Meniul zilei la Adakeea Grill, Hidișelu de Jos — preparate, feluri și prețuri actualizate zilnic.",
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "Meniul zilei · Adakeea Grill",
    description: "Preparate și prețuri actualizate zilnic la Adakeea Grill.",
    url: absoluteUrl("/menu"),
    type: "website",
  },
};

export default async function MenuPage() {
  const settings = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const take = Math.min(30, Math.max(1, settings?.publicMenuHistoryLimit ?? 1));

  const menus = await prisma.dailyMenu.findMany({
    where: { published: true },
    orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
    include: menuDetailInclude,
    take,
  });

  return (
    <div className="page">
      <JsonLd data={menuJsonLd(menus)} />
      <SiteHeader />
      <main className="section">
        <MenuPageContent menus={menus} />
      </main>
    </div>
  );
}

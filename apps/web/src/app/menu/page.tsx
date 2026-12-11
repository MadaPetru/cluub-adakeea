import type { Metadata } from "next";
import { MenuPageContent } from "@/components/MenuPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meniul zilei",
  description: "Meniul zilei la Adakeea Grill — preparate și prețuri actualizate zilnic.",
};

export default async function MenuPage() {
  const menu = await prisma.dailyMenu.findFirst({
    where: { published: true },
    orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <MenuPageContent menu={menu} />
      </main>
    </div>
  );
}

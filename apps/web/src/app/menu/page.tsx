import type { Metadata } from "next";
import { MenuPageContent } from "@/components/MenuPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { menuDetailInclude } from "@/lib/menu-include";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meniul zilei",
  description: "Meniul zilei la Adakeea Grill — preparate și prețuri actualizate zilnic.",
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
      <SiteHeader />
      <main className="section">
        <MenuPageContent menus={menus} />
      </main>
    </div>
  );
}

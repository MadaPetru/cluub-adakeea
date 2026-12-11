import type { Metadata } from "next";
import { HomeHero } from "@/components/HomeHero";
import { HomeHighlights } from "@/components/HomeHighlights";
import { HomeQrSection } from "@/components/HomeQrSection";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { menuDetailInclude } from "@/lib/menu-include";
import {
  absoluteUrl,
  eventsJsonLd,
  restaurantJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { isLoyaltyQrEnabled } from "@/lib/features";
import { SITE_DESCRIPTION_RO, SITE_NAME } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} · Hidișelu de Jos` },
  description: SITE_DESCRIPTION_RO,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} · Grill & loyalty`,
    description: SITE_DESCRIPTION_RO,
    url: absoluteUrl("/"),
    type: "website",
  },
};

export default async function HomePage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const take = Math.min(30, Math.max(1, restaurant?.publicMenuHistoryLimit ?? 1));
  const now = new Date();

  const [menus, events, loyaltyQr] = await Promise.all([
    prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      include: menuDetailInclude,
      take: Math.min(take, 5),
    }),
    prisma.event.findMany({
      where: {
        published: true,
        startsAt: { gte: new Date(now.getTime() - 2 * 60 * 60 * 1000) },
      },
      orderBy: { startsAt: "asc" },
      take: 4,
    }),
    isLoyaltyQrEnabled(),
  ]);

  const carouselMenus = menus.map((menu) => ({
    id: menu.id,
    title: menu.title,
    body: menu.body,
    menuPrice: menu.menuPrice,
    menuDate: menu.menuDate,
    courses: menu.courses.map((course) => ({
      id: course.id,
      title: course.title,
      items: course.items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
      })),
    })),
  }));

  return (
    <div className="page">
      <JsonLd data={[restaurantJsonLd(restaurant), websiteJsonLd(), eventsJsonLd(events, restaurant?.address)]} />
      <SiteHeader />
      <main>
        <HomeHero tagline={restaurant?.tagline} loyaltyQr={loyaltyQr} />
        <HomeHighlights menus={carouselMenus} events={events} fallbackAddress={restaurant?.address} />
        {loyaltyQr ? <HomeQrSection /> : null}
      </main>
    </div>
  );
}

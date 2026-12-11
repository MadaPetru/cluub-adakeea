import { HomeHero } from "@/components/HomeHero";
import { HomeHighlights } from "@/components/HomeHighlights";
import { HomeQrSection } from "@/components/HomeQrSection";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { menuDetailInclude } from "@/lib/menu-include";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const take = Math.min(30, Math.max(1, restaurant?.publicMenuHistoryLimit ?? 1));
  const now = new Date();

  const [menus, events] = await Promise.all([
    prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      include: menuDetailInclude,
      take,
    }),
    prisma.event.findMany({
      where: {
        published: true,
        startsAt: { gte: new Date(now.getTime() - 2 * 60 * 60 * 1000) },
      },
      orderBy: { startsAt: "asc" },
      take: 4,
    }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant?.name || "Adakeea Grill",
    image: "https://club-adakeea.vercel.app/brand/adakeea-logo.jpg",
    url: "https://club-adakeea.vercel.app",
    telephone: restaurant?.phone,
    email: restaurant?.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant?.address || "DN76 4",
      addressLocality: "Hidișelu de Jos",
      addressRegion: "Bihor",
      addressCountry: "RO",
    },
    geo:
      restaurant?.mapLat && restaurant?.mapLng
        ? {
            "@type": "GeoCoordinates",
            latitude: restaurant.mapLat,
            longitude: restaurant.mapLng,
          }
        : undefined,
    servesCuisine: ["Grill", "Romanian"],
    openingHours: restaurant?.hours,
  };

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main>
        <HomeHero tagline={restaurant?.tagline} />
        <HomeHighlights menus={menus} events={events} fallbackAddress={restaurant?.address} />
        <HomeQrSection />
      </main>
    </div>
  );
}

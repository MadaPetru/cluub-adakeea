import type { Metadata } from "next";
import { EventsPageContent } from "@/components/EventsPageContent";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Evenimente",
  description: "Evenimente la Adakeea Grill — meciuri, seri speciale și program.",
};

export default async function EventsPage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const now = new Date();
  const events = await prisma.event.findMany({
    where: {
      published: true,
      startsAt: { gte: new Date(now.getTime() - 6 * 60 * 60 * 1000) },
    },
    orderBy: { startsAt: "asc" },
    take: 40,
  });

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <EventsPageContent events={events} fallbackAddress={restaurant?.address} />
      </main>
    </div>
  );
}

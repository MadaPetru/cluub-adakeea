import type { Metadata } from "next";
import { EventsPageContent } from "@/components/EventsPageContent";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";
import { REVALIDATE_PUBLIC, absoluteUrl, eventsJsonLd } from "@/lib/seo";

export const revalidate = REVALIDATE_PUBLIC;

export const metadata: Metadata = {
  title: "Evenimente",
  description:
    "Evenimente la Adakeea Grill — meciuri, seri speciale și program. Vezi când suntem deschiși pentru eveniment.",
  alternates: { canonical: "/events" },
  openGraph: {
    title: "Evenimente · Adakeea Grill",
    description: "Meciuri, karaoke și seri speciale la Adakeea Grill, Hidișelu de Jos.",
    url: absoluteUrl("/events"),
    type: "website",
  },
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
      <JsonLd data={eventsJsonLd(events, restaurant?.address)} />
      <SiteHeader />
      <main className="section">
        <EventsPageContent events={events} fallbackAddress={restaurant?.address} />
      </main>
    </div>
  );
}

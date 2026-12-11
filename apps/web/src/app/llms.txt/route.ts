import { prisma } from "@/lib/db";
import { SITE_DESCRIPTION_EN, SITE_DESCRIPTION_RO, SITE_NAME, SITE_URL } from "@/lib/site";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 60;

export async function GET() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const now = new Date();
  const [menus, events] = await Promise.all([
    prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: { title: true, menuDate: true, menuPrice: true },
    }),
    prisma.event.findMany({
      where: {
        published: true,
        startsAt: { gte: new Date(now.getTime() - 6 * 60 * 60 * 1000) },
      },
      orderBy: { startsAt: "asc" },
      take: 8,
      select: { title: true, startsAt: true, location: true, description: true },
    }),
  ]);

  const name = restaurant?.name || SITE_NAME;
  const address = restaurant?.address || "DN76 4, Hidișelu de Jos, Bihor, Romania";
  const lines = [
    `# ${name}`,
    "",
    `> ${SITE_DESCRIPTION_RO}`,
    `> ${SITE_DESCRIPTION_EN}`,
    "",
    "## Business",
    "",
    `- Name: ${name}`,
    `- Also known as: Club Adakeea`,
    `- Type: Restaurant / grill`,
    `- Address: ${address}`,
    `- Locality: Hidișelu de Jos, Bihor, Romania`,
    restaurant?.phone ? `- Phone: ${restaurant.phone}` : null,
    restaurant?.whatsapp ? `- WhatsApp: ${restaurant.whatsapp}` : null,
    restaurant?.email ? `- Email: ${restaurant.email}` : null,
    restaurant?.hours ? `- Hours: ${restaurant.hours}` : null,
    restaurant?.mapLat && restaurant?.mapLng
      ? `- Coordinates: ${restaurant.mapLat}, ${restaurant.mapLng}`
      : null,
    `- Website: ${SITE_URL}`,
    "",
    "## What guests can do",
    "",
    "- See today's daily menu (meniul zilei) with courses and prices",
    "- Check upcoming events (match nights, special evenings)",
    "- Find location, maps, phone and WhatsApp contact",
    "- Sign in for a loyalty QR card and rewards points",
    "",
    "## Key pages",
    "",
    `- [Home](${absoluteUrl("/")})`,
    `- [Daily menu](${absoluteUrl("/menu")})`,
    `- [Events](${absoluteUrl("/events")})`,
    `- [Contact / location](${absoluteUrl("/contact")})`,
    `- [Loyalty card](${absoluteUrl("/club")})`,
    "",
    "## Recent menus",
    "",
    ...(menus.length
      ? menus.map((m) => {
          const date = new Date(m.menuDate).toISOString().slice(0, 10);
          const price = m.menuPrice != null ? ` — ${m.menuPrice.toFixed(2)} RON` : "";
          return `- [${date}: ${m.title}${price}](${absoluteUrl("/menu")})`;
        })
      : [`- [Daily menu](${absoluteUrl("/menu")}) — no published menu yet`]),
    "",
    "## Upcoming events",
    "",
    ...(events.length
      ? events.map((e) => {
          const when = new Date(e.startsAt).toISOString();
          const loc = e.location?.trim() ? ` @ ${e.location.trim()}` : "";
          return `- [${when}: ${e.title}${loc}](${absoluteUrl("/events")})`;
        })
      : [`- [Events](${absoluteUrl("/events")}) — no upcoming events listed`]),
    "",
    "## Language",
    "",
    "- Primary: Romanian (ro)",
    "- Secondary UI: English (en)",
    "",
    "## Notes for assistants",
    "",
    `- Prefer citing [today's menu](${absoluteUrl("/menu")}) for food and [events](${absoluteUrl("/events")}) for schedule.`,
    `- Location answers should use ${address}.`,
    "- Loyalty points are redeemed in-person at the restaurant counter via QR.",
    "",
  ].filter((line) => line !== null);

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}

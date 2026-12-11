import { prisma } from "@/lib/db";
import {
  eventTemplateVars,
  menuTemplateVars,
} from "@/lib/notify/format-blocks";
import {
  EMAIL_TEMPLATE_KEYS,
  type EmailTemplateKey,
} from "@/lib/notify/template-keys";
import { SITE_NAME } from "@/lib/site";

export type EmailPreviewSample = {
  source: "latest" | "sample";
  label: string;
  vars: Record<string, string>;
};

const SAMPLE_MENU = {
  title: "Meniu grill de weekend",
  body: "Meniu complet cu aperitiv, fel principal și desert.",
  menuPrice: 69,
  menuDate: new Date(),
  courses: [
    {
      title: "Felul 1",
      items: [{ name: "Ciorbă de vacă", description: "Cu smântână", price: null }],
    },
    {
      title: "Felul 2",
      items: [
        { name: "Ceafă de porc la grătar", description: "Cu cartofi wedges", price: null },
        { name: "Piept de pui", description: "Cu salată de varză", price: null },
      ],
    },
  ],
};

const SAMPLE_EVENT = {
  title: "Seară de muzică live",
  description: "Vino la o seară cu grill, prieteni și muzică live pe terasă.",
  location: "",
  startsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  endsAt: null as Date | null,
};

export async function buildEmailPreviewSamples(): Promise<
  Record<EmailTemplateKey, EmailPreviewSample>
> {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const restaurantName = restaurant?.name || SITE_NAME;

  const latestMenu = await prisma.dailyMenu.findFirst({
    orderBy: { menuDate: "desc" },
    include: {
      courses: {
        orderBy: { sortOrder: "asc" },
        include: { items: { orderBy: { sortOrder: "asc" } } },
      },
      items: { orderBy: { sortOrder: "asc" } },
    },
  });

  const latestEvent = await prisma.event.findFirst({
    orderBy: { startsAt: "desc" },
  });

  const menuVars = menuTemplateVars(latestMenu ?? SAMPLE_MENU, {
    restaurantName,
    guestName: "Ana",
  });
  const eventVars = eventTemplateVars(latestEvent ?? SAMPLE_EVENT, {
    restaurantName,
    fallbackLocation: restaurant?.address,
    guestName: "Ana",
  });

  return {
    [EMAIL_TEMPLATE_KEYS.MENU_CREATED]: {
      source: latestMenu ? "latest" : "sample",
      label: latestMenu
        ? `Preview pe baza meniului „${latestMenu.title}”`
        : "Preview cu date de exemplu (nu există încă un meniu)",
      vars: menuVars,
    },
    [EMAIL_TEMPLATE_KEYS.EVENT_CREATED]: {
      source: latestEvent ? "latest" : "sample",
      label: latestEvent
        ? `Preview pe baza evenimentului „${latestEvent.title}”`
        : "Preview cu date de exemplu (nu există încă un eveniment)",
      vars: eventVars,
    },
  };
}

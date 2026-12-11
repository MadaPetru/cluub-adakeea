import { SITE_NAME, SITE_URL } from "@/lib/site";

export const REVALIDATE_PUBLIC = 60;

type RestaurantLike = {
  name?: string | null;
  tagline?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  hours?: string | null;
  mapLat?: number | null;
  mapLng?: number | null;
} | null;

export function absoluteUrl(path = "/") {
  const base = SITE_URL.replace(/\/$/, "");
  if (!path || path === "/") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function restaurantJsonLd(restaurant?: RestaurantLike) {
  const name = restaurant?.name || SITE_NAME;
  const lat = restaurant?.mapLat;
  const lng = restaurant?.mapLng;

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${absoluteUrl("/")}#restaurant`,
    name,
    alternateName: "Club Adakeea",
    description:
      restaurant?.tagline ||
      "Restaurant grill în Hidișelu de Jos (Bihor) — meniul zilei, evenimente și card de loialitate.",
    url: absoluteUrl("/"),
    image: [absoluteUrl("/brand/adakeea-logo.jpg"), absoluteUrl("/brand/icon-512.png")],
    telephone: restaurant?.phone || undefined,
    email: restaurant?.email || undefined,
    servesCuisine: ["Grill", "Romanian", "BBQ"],
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant?.address || "DN76 4",
      addressLocality: "Hidișelu de Jos",
      addressRegion: "Bihor",
      addressCountry: "RO",
    },
    geo:
      lat && lng
        ? {
            "@type": "GeoCoordinates",
            latitude: lat,
            longitude: lng,
          }
        : undefined,
    openingHours: restaurant?.hours || undefined,
    potentialAction: {
      "@type": "ViewAction",
      target: absoluteUrl("/menu"),
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${absoluteUrl("/")}#website`,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: ["ro-RO", "en"],
    publisher: { "@id": `${absoluteUrl("/")}#restaurant` },
  };
}

export function menuJsonLd(
  menus: Array<{
    title: string;
    body?: string | null;
    menuPrice?: number | null;
    menuDate: string | Date;
    courses?: Array<{
      title: string;
      items: Array<{ name: string; description?: string | null; price?: number | null }>;
    }>;
  }>,
) {
  const latest = menus[0];
  if (!latest) {
    return {
      "@context": "https://schema.org",
      "@type": "Menu",
      name: "Meniul zilei — Adakeea Grill",
      url: absoluteUrl("/menu"),
      inLanguage: "ro-RO",
    };
  }

  const sections =
    latest.courses?.map((course) => ({
      "@type": "MenuSection",
      name: course.title || "Preparate",
      hasMenuItem: course.items.map((item) => ({
        "@type": "MenuItem",
        name: item.name,
        description: item.description || undefined,
        offers:
          item.price != null
            ? {
                "@type": "Offer",
                price: item.price,
                priceCurrency: "RON",
              }
            : latest.menuPrice != null
              ? {
                  "@type": "Offer",
                  price: latest.menuPrice,
                  priceCurrency: "RON",
                }
              : undefined,
      })),
    })) ?? [];

  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: latest.title,
    description: latest.body || `Meniul zilei la ${SITE_NAME}`,
    url: absoluteUrl("/menu"),
    inLanguage: "ro-RO",
    mainEntityOfPage: absoluteUrl("/menu"),
    hasMenuSection: sections,
    offers:
      latest.menuPrice != null
        ? {
            "@type": "Offer",
            price: latest.menuPrice,
            priceCurrency: "RON",
          }
        : undefined,
  };
}

export function eventsJsonLd(
  events: Array<{
    id: string;
    title: string;
    description?: string | null;
    location?: string | null;
    startsAt: string | Date;
    endsAt?: string | Date | null;
  }>,
  fallbackAddress?: string | null,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Evenimente — ${SITE_NAME}`,
    url: absoluteUrl("/events"),
    numberOfItems: events.length,
    itemListElement: events.map((event, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Event",
        "@id": `${absoluteUrl("/events")}#${event.id}`,
        name: event.title,
        description: event.description || undefined,
        startDate: new Date(event.startsAt).toISOString(),
        endDate: event.endsAt ? new Date(event.endsAt).toISOString() : undefined,
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: {
          "@type": "Place",
          name: SITE_NAME,
          address: event.location?.trim() || fallbackAddress || "DN76 4, Hidișelu de Jos",
        },
        organizer: {
          "@type": "Restaurant",
          name: SITE_NAME,
          url: absoluteUrl("/"),
        },
        url: absoluteUrl("/events"),
      },
    })),
  };
}

export function stringifyJsonLd(data: unknown | unknown[]) {
  const payload = Array.isArray(data) ? data : [data];
  return JSON.stringify(payload.length === 1 ? payload[0] : payload);
}

import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { isLoyaltyQrEnabled } from "@/lib/features";
import { SITE_URL } from "@/lib/site";
import { REVALIDATE_PUBLIC } from "@/lib/seo";

export const revalidate = REVALIDATE_PUBLIC;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let menuUpdated = now;
  let eventUpdated = now;
  let loyaltyQr = false;

  try {
    const [latestMenu, latestEvent, loyalty] = await Promise.all([
      prisma.dailyMenu.findFirst({
        where: { published: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.event.findFirst({
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      isLoyaltyQrEnabled(),
    ]);
    if (latestMenu?.updatedAt) menuUpdated = latestMenu.updatedAt;
    if (latestEvent?.updatedAt) eventUpdated = latestEvent.updatedAt;
    loyaltyQr = loyalty;
  } catch {
    // Build-time / DB unavailable — fall back to now
  }

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: menuUpdated > eventUpdated ? menuUpdated : eventUpdated,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/menu`,
      lastModified: menuUpdated,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/events`,
      lastModified: eventUpdated,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  if (loyaltyQr) {
    entries.splice(4, 0, {
      url: `${SITE_URL}/club`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  return entries;
}

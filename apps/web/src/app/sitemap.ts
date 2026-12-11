import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = ["", "/menu", "/events", "/contact", "/club", "/login", "/register", "/terms", "/privacy", "/cookies"];

  return paths.map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified: now,
    changeFrequency: path === "/menu" || path === "/events" || path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/menu" || path === "/events" || path === "/contact" ? 0.9 : 0.6,
  }));
}

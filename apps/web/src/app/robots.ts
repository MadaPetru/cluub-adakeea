import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/admin/", "/api/", "/staff", "/auth/", "/login", "/register"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt"],
        disallow,
      },
      // AI / answer-engine crawlers — allow public content for citations
      {
        userAgent: "GPTBot",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
      {
        userAgent: "ChatGPT-User",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
      {
        userAgent: "Google-Extended",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
      {
        userAgent: "Applebot-Extended",
        allow: ["/", "/menu", "/events", "/contact", "/llms.txt"],
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

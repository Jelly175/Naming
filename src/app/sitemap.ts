import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/privacy-policy",
    "/terms-and-conditions",
    "/refund-policy",
    "/contact-us",
  ];

  return routes.map((route) => ({
    changeFrequency: route ? "monthly" : "weekly",
    lastModified: new Date(),
    priority: route ? 0.7 : 1,
    url: `${siteConfig.url}${route}`,
  }));
}

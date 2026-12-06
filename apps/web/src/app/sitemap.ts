import type { MetadataRoute } from "next";

import { GUIDES } from "@/content/guides";
import { TOOLS } from "@/content/tools";
import { MARKETING_ROUTES } from "@/lib/seo/routes";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://unicebim.com";

/**
 * Built from the route registry and the content collections, so a new guide or
 * tool is indexed the moment it ships — nobody has to remember this file.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticEntries = MARKETING_ROUTES.map((route) => ({
    url: route.path === "/" ? siteUrl : `${siteUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const toolEntries = TOOLS.map((tool) => ({
    url: `${siteUrl}/araclar/${tool.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const guideEntries = GUIDES.map((guide) => ({
    url: `${siteUrl}/rehber/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...toolEntries, ...guideEntries];
}

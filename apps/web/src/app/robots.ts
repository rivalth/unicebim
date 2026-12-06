import type { MetadataRoute } from "next";

import { PRIVATE_ROUTE_PREFIXES } from "@/lib/seo/routes";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://unicebim.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_ROUTE_PREFIXES,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

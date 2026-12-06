import type { MetadataRoute } from "next";

import { LOGO_URLS } from "@/components/brand/logo";

/**
 * Web app manifest: lets students install unicebim from the browser without
 * going to a store, which is the cheapest install path we have.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UniCebim — Öğrenci Bütçe Takibi",
    short_name: "UniCebim",
    description:
      "Üniversite öğrencileri için bütçe ve harcama takibi. Bugün ne kadar harcayabileceğini gör.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F6F7FB",
    theme_color: "#0057E8",
    lang: "tr",
    categories: ["finance", "productivity", "education"],
    icons: [
      {
        src: LOGO_URLS.png,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: LOGO_URLS.svg,
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

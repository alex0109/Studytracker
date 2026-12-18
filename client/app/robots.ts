import type { MetadataRoute } from "next";
import { SITE_URL } from "@/shared/config";

// The landing page and the library are for search engines. Personal pages need an account, and
// shared materials are private links: none of them belong in results
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/materials",
        "/essays",
        "/statistics",
        "/limits",
        "/app",
        "/calendar",
        "/account",
        "/duo",
        "/stuart",
        "/share/",
        "/error",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

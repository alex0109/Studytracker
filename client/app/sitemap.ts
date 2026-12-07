import type { MetadataRoute } from "next";
import { fetchAllLibraryItems } from "@/entities/library/api/server";
import { SITE_URL } from "@/shared/config";
import { LANGUAGES } from "@/shared/i18n/config";

// New library materials reach search engines within the hour
export const revalidate = 3600;

// Public pages only; everything else is behind sign-in
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await fetchAllLibraryItems();

  // The landing page in each language, every entry naming all of them (hreflang)
  const landing = { languages: Object.fromEntries(LANGUAGES.map((language) => [language, `${SITE_URL}/home?lang=${language}`])) };

  return [
    { url: `${SITE_URL}/home`, changeFrequency: "monthly", priority: 1, alternates: landing },
    ...LANGUAGES.map((language) => ({
      url: `${SITE_URL}/home?lang=${language}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
      alternates: landing,
    })),
    { url: `${SITE_URL}/guide`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/library`, changeFrequency: "weekly", priority: 0.9 },
    ...items.map((item) => ({
      url: `${SITE_URL}/library/${item.id}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/sign-up`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/sign-in`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}

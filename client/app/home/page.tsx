import type { Metadata } from "next";
import { Suspense } from "react";
import { FAQ_ITEMS, FeedbackSection, Landing } from "../(client)/(home)";
import { Navigation } from "@/widgets/Navigation";
import { AccountDeletedNotice } from "@/features/account/delete-account";
import { getServerT } from "@/shared/i18n/server";
import { isLanguage, LANGUAGES, type Language } from "@/shared/i18n";
import { OG_LOCALES, SITE_NAME, SITE_URL } from "@/shared/config";

interface LandingPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

// Each language has its own address for search engines (the proxy renders it in that language);
// plain /home answers in the visitor's own language and is the default
const landingPath = (language?: Language) => (language ? `/home?lang=${language}` : "/home");

const hreflang = {
  ...Object.fromEntries(LANGUAGES.map((language) => [language, landingPath(language)])),
  en: landingPath("en-GB"),
  "x-default": landingPath(),
};

export const generateMetadata = async ({ searchParams }: LandingPageProps): Promise<Metadata> => {
  const { t, language } = await getServerT();
  const { lang } = await searchParams;
  const canonical = landingPath(isLanguage(lang) ? lang : undefined);
  const title = t("meta.landingTitle");
  const description = t("meta.landingDescription");

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages: hreflang },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALES[language],
      alternateLocale: LANGUAGES.filter((other) => other !== language).map((other) => OG_LOCALES[other]),
      url: canonical,
      title,
      description,
      images: ["/opengraph-image"],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
};

type ServerT = Awaited<ReturnType<typeof getServerT>>["t"];

// What the site is, for search engines: a free web app for studying, and the answers on the page
const structuredData = (t: ServerT, language: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: language,
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      description: t("meta.landingDescription"),
      inLanguage: language,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Person", name: "Oleksii Slipokurov" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/home#faq`,
      inLanguage: language,
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: t(`landing.faq.items.${item}.q`),
        acceptedAnswer: { "@type": "Answer", text: t(`landing.faq.items.${item}.a`) },
      })),
    },
  ],
});

const Page = async () => {
  const { t, language } = await getServerT();
  // "<" is escaped so text in the data can never close the script tag
  const json = JSON.stringify(structuredData(t, language)).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      {/* An opaque page: the site's colour washes stay off the landing, it is set on plain paper */}
      <div className="relative bg-neutral-50 dark:bg-neutral-950">
        <Navigation />
        <Suspense>
          <AccountDeletedNotice />
        </Suspense>
        {/* Server-rendered from top to bottom; only the buttons, the first question, the navigation
            and the feedback form run in the browser. Clipped, not hidden, so the sticky days still stick */}
        <div className="flex flex-col items-center gap-24 overflow-x-clip pb-24 md:gap-32">
          <Landing t={t} />
          <FeedbackSection />
        </div>
      </div>
    </>
  );
};

export default Page;

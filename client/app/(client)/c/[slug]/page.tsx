import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cardImagePath, cardPagePath, CARD_SIZES, getPublicShareCard, joinPath } from "@/entities/share-card";
import { getServerT } from "@/shared/i18n/server";
import { OG_LOCALES, SITE_NAME, SITE_URL } from "@/shared/config";

type Props = { params: Promise<{ slug: string }> };

// A shared progress card. Indexable, like the user chose; a revoked card is simply not found
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug } = await params;
  const card = await getPublicShareCard(slug);
  if (!card) return { title: SITE_NAME };

  const { t, language } = await getServerT();
  const title = card.snapshot.materials[0]?.title
    ? t("shareCards.page.titleWithMaterial", { material: card.snapshot.materials[0].title })
    : t("shareCards.page.title");
  const image = `${SITE_URL}${cardImagePath(slug, "post", language)}`;

  return {
    title: `${title} | ${SITE_NAME}`,
    description: t("shareCards.page.description"),
    alternates: { canonical: `${SITE_URL}${cardPagePath(slug)}` },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALES[language],
      url: `${SITE_URL}${cardPagePath(slug)}`,
      title,
      description: t("shareCards.page.description"),
      images: [{ url: image, ...CARD_SIZES.post, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: t("shareCards.page.description"), images: [image] },
  };
};

const CardPage = async ({ params }: Props) => {
  const { slug } = await params;
  const card = await getPublicShareCard(slug);
  if (!card) notFound();

  const { t, language } = await getServerT();
  const { width, height } = CARD_SIZES.post;

  return (
    <main className="flex w-full flex-col items-center gap-6 px-4 py-10">
      {/* eslint-disable-next-line @next/next/no-img-element -- the picture is the card's own image route */}
      <img
        src={cardImagePath(slug, "post", language)}
        width={width}
        height={height}
        alt={t("shareCards.page.alt")}
        className="h-auto w-full max-w-md rounded-2xl shadow-lg"
      />
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <p className="text-neutral-600 dark:text-neutral-300">{t("shareCards.page.pitch")}</p>
        <Link
          href={joinPath(card.snapshot.referralCode)}
          className="rounded-full bg-neutral-900 px-6 py-3 text-white transition hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {t("shareCards.page.cta")}
        </Link>
      </div>
    </main>
  );
};

export default CardPage;

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { CARD_SIZES, CardArt, getPublicShareCard, type CardFormat } from "@/entities/share-card";
import { DEFAULT_LANGUAGE, isLanguage } from "@/shared/i18n/config";
import { createI18n } from "@/shared/i18n/create-i18n";
import { resources } from "@/shared/i18n/resources";
import { SITE_URL } from "@/shared/config";

// PT Serif covers Cyrillic and æøå; read once, it doesn't depend on the request
const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/PT_Serif-Web-Regular.ttf")),
  readFile(join(process.cwd(), "assets/fonts/PT_Serif-Web-Bold.ttf")),
]);

// The picture of a share card: 1080×1920 for stories, 1080×1350 for posts. Drawn only from the card's
// frozen snapshot; a revoked or unknown card has no picture
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const query = new URL(request.url).searchParams;
  const format: CardFormat = query.get("format") === "post" ? "post" : "story";
  const asked = query.get("lang");
  const language = isLanguage(asked) ? asked : DEFAULT_LANGUAGE;

  const card = await getPublicShareCard(slug);
  if (!card) return new Response("Not found", { status: 404 });

  const [regular, bold] = await fonts;
  const { t } = createI18n(language, resources);

  return new ImageResponse(
    <CardArt snapshot={card.snapshot} format={format} t={t} locale={language} site={new URL(SITE_URL).host} />,
    {
      ...CARD_SIZES[format],
      fonts: [
        { name: "PT Serif", data: regular, weight: 400, style: "normal" },
        { name: "PT Serif", data: bold, weight: 700, style: "normal" },
      ],
      // A card never changes; a revoked one may stay in caches for these five minutes
      headers: { "Cache-Control": "public, max-age=300, s-maxage=300" },
    },
  );
}

"use client";

import { FC } from "react";
import { useTranslation } from "@/shared/i18n";
import { Skeleton } from "@/shared/radix-ui";
import { CARD_SIZES, CardArt, type CardFormat, type IShareCardSnapshot } from "@/entities/share-card";

// The card drawn by the same component as its image, scaled down to fit the dialog
export const CardPreview: FC<{ snapshot: IShareCardSnapshot | undefined; format: CardFormat; width: number }> = ({
  snapshot,
  format,
  width,
}) => {
  const { t, i18n } = useTranslation();
  const size = CARD_SIZES[format];
  const scale = width / size.width;
  const height = Math.round(size.height * scale);

  if (!snapshot) return <Skeleton className="rounded-2xl" style={{ width, height }} />;

  return (
    <div className="overflow-hidden rounded-2xl shadow-lg" style={{ width, height }} aria-hidden>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: size.width, height: size.height }}>
        <CardArt snapshot={snapshot} format={format} t={t} locale={i18n.language} site={typeof window === "undefined" ? "" : window.location.host} />
      </div>
    </div>
  );
};

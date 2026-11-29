"use client";

import { FC, useState } from "react";
import { LuExternalLink, LuShare2, LuUnlink } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { Button, Skeleton } from "@/shared/radix-ui";
import { ConfirmModal, EmptyState } from "@/shared/ui";
import { cardPagePath, useRevokeShareCard, useShareCards, type IShareCard } from "@/entities/share-card";

// The user's shared cards, newest first; revoking one makes its page and picture disappear for everyone
export const ShareCardsList: FC = () => {
  const { t, i18n } = useTranslation();
  const { shareCardsData, shareCardsIsPending } = useShareCards();
  const { revokeShareCard, revokeShareCardIsPending } = useRevokeShareCard();
  const [revoking, setRevoking] = useState<IShareCard | null>(null);

  if (shareCardsIsPending) return <Skeleton className="h-24 w-full" />;
  if (!shareCardsData?.length)
    return <EmptyState icon={<LuShare2 />} title={t("shareCards.settings.empty")} text={t("shareCards.settings.emptyText")} className="my-2" />;

  const titleOf = (card: IShareCard) =>
    card.snapshot.materials.map((material) => material.title).filter(Boolean).join(", ") || t(`shareCards.templates.${card.template}`);

  return (
    <>
      <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
        {shareCardsData.map((card) => (
          <li key={card.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">{titleOf(card)}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {t(`shareCards.templates.${card.template}`)} ·{" "}
                {new Date(card.createdAt).toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric" })}
                {card.revokedAt && ` · ${t("shareCards.settings.revoked")}`}
              </p>
            </div>
            {!card.revokedAt && (
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon-sm" asChild aria-label={t("shareCards.settings.open")}>
                  <a href={cardPagePath(card.slug)} target="_blank" rel="noreferrer">
                    <LuExternalLink />
                  </a>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={t("shareCards.settings.revoke")} onClick={() => setRevoking(card)}>
                  <LuUnlink />
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <ConfirmModal
        open={!!revoking}
        onClose={() => setRevoking(null)}
        onConfirm={async () => {
          if (revoking) await revokeShareCard(revoking.id);
          setRevoking(null);
        }}
        title={t("shareCards.settings.revokeTitle")}
        description={t("shareCards.settings.revokeText")}
        confirmText={t("shareCards.settings.revoke")}
        pending={revokeShareCardIsPending}
        icon={<LuUnlink />}
      />
    </>
  );
};

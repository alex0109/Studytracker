"use client";

import { FC, useMemo, useState } from "react";
import { LuCopy, LuDownload, LuShare2 } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { Button, toast } from "@/shared/radix-ui";
import { Modal } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useDebounce } from "@/shared/hooks";
import {
  cardPagePath,
  useCreateShareCard,
  useShareCardPreview,
  type CardFormat,
  type IShareCard,
  type IShareCardCreate,
} from "@/entities/share-card";
import { downloadFile, fetchCardImage, shareFile } from "../lib/share-image";
import { CardPreview } from "./card-preview";

const Toggle: FC<{ checked: boolean; onChange: (value: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/60">
    <span className="text-sm text-neutral-800 dark:text-neutral-100">{label}</span>
    <input type="checkbox" className="size-4 accent-neutral-900 dark:accent-white" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
);

// "My essay: 64 → 78": the first and the latest score of one essay. Scores only, never its title or text
const ShareEssayCardModal: FC<{ essayId: string; onClose: () => void }> = ({ essayId, onClose }) => {
  const { t, i18n } = useTranslation();
  const { createShareCard, createShareCardIsPending } = useCreateShareCard();
  const [showDisplayName, setShowDisplayName] = useState(false);
  const [hideExactNumbers, setHideExactNumbers] = useState(false);
  const [format, setFormat] = useState<CardFormat>("story");
  const [created, setCreated] = useState<{ card: IShareCard; image: File } | null>(null);

  const request: IShareCardCreate = useMemo(
    () => ({ template: "EssayProgress", materialIds: [], visibleMetrics: [], showDisplayName, hideExactNumbers, essayId }),
    [essayId, showDisplayName, hideExactNumbers],
  );
  const { previewData } = useShareCardPreview(useDebounce(created ? null : request, 350));
  const url = created ? `${window.location.origin}${cardPagePath(created.card.slug)}` : "";

  const create = async () => {
    try {
      const card = await createShareCard(request);
      setCreated({ card, image: await fetchCardImage(card.slug, format, i18n.language) });
    } catch {
      toast({ title: t("shareCards.creator.failed"), variant: "error" });
    }
  };

  const share = async () => {
    if (!created) return;
    try {
      if (await shareFile(created.image, url, t("shareCards.page.title"))) return;
    } catch {
      // Falls back to download and a copied link below
    }
    downloadFile(created.image);
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    toast({ title: t("shareCards.creator.downloaded"), variant: "success" });
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    toast({ title: t("shareCards.creator.copied"), variant: "success" });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={t("shareCards.essay.title")}
      description={t("shareCards.essay.subtitle")}
      icon={<LuShare2 />}
      size="lg"
      footer={
        created ? (
          <>
            <Button variant="outline" onClick={copy}>
              <LuCopy /> {t("shareCards.creator.copy")}
            </Button>
            <Button onClick={share}>
              <LuShare2 /> {t("shareCards.creator.share")}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button onClick={create} disabled={createShareCardIsPending}>
              <LuDownload /> {t("shareCards.creator.create")}
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-3">
          <CardPreview snapshot={created?.card.snapshot ?? previewData} format={format} width={format === "story" ? 180 : 220} />
          {!created && (
            <div className="flex gap-1 rounded-full bg-neutral-100 p-1 text-xs dark:bg-neutral-800">
              {(["story", "post"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormat(value)}
                  className={cn(
                    "rounded-full px-3 py-1",
                    format === value ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white" : "text-neutral-500",
                  )}
                >
                  {t(`shareCards.formats.${value}`)}
                </button>
              ))}
            </div>
          )}
        </div>
        {created ? (
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <p className="text-sm text-neutral-600 dark:text-neutral-300">{t("shareCards.creator.ready")}</p>
            <a href={url} target="_blank" rel="noreferrer" className="truncate text-sm font-medium underline">
              {url}
            </a>
            <p className="text-xs text-neutral-500">{t("shareCards.creator.revokeHint")}</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="px-3 text-sm text-neutral-600 dark:text-neutral-300">{t("shareCards.essay.privacy")}</p>
            <Toggle label={t("shareCards.creator.showName")} checked={showDisplayName} onChange={setShowDisplayName} />
            <Toggle label={t("shareCards.creator.hideNumbers")} checked={hideExactNumbers} onChange={setHideExactNumbers} />
          </div>
        )}
      </div>
    </Modal>
  );
};

export const ShareEssayButton: FC<{ essayId: string; className?: string }> = ({ essayId, className }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" className={className} onClick={() => setOpen(true)}>
        <LuShare2 aria-hidden /> {t("shareCards.essay.open")}
      </Button>
      {open && <ShareEssayCardModal essayId={essayId} onClose={() => setOpen(false)} />}
    </>
  );
};

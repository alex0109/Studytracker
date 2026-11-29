"use client";

import { FC, useMemo, useState } from "react";
import { LuCopy, LuDownload, LuShare2 } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { Button, toast } from "@/shared/radix-ui";
import { Modal } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useDebounce } from "@/shared/hooks";
import { useMaterialAll } from "@/entities/material";
import { milestoneLabel, type IMilestone } from "@/entities/material-history";
import {
  CARD_METRICS,
  cardPagePath,
  isRecap,
  RECAP_METRICS,
  metricLabel,
  useCreateShareCard,
  useShareCardPreview,
  type CardFormat,
  type HistoryMetric,
  type IShareCard,
  type IShareCardCreate,
  type ShareCardTemplate,
} from "@/entities/share-card";
import { downloadFile, fetchCardImage, shareFile } from "../lib/share-image";
import { CardPreview } from "./card-preview";

const MAX_MATERIALS = 4;
// A recap can sum up all of one's study
const MAX_RECAP_MATERIALS = 20;
const CHOOSABLE: ShareCardTemplate[] = ["ThenVsNow", "MonthlyRecap", "YearRecap"];

const thisMonth = () => new Date().toISOString().slice(0, 7);
const thisYear = () => new Date().getFullYear();

interface CreateShareCardModalProps {
  open: boolean;
  onClose: () => void;
  materialId: string;
  // Opens the milestone card of this milestone, e.g. from the "share this?" prompt
  milestone?: IMilestone;
}

const Toggle: FC<{ checked: boolean; onChange: (value: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/60">
    <span className="text-sm text-neutral-800 dark:text-neutral-100">{label}</span>
    <input type="checkbox" className="size-4 accent-neutral-900 dark:accent-white" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
);

// Choose what a card shows (nothing but the title at first), see it, then share its picture and link
export const CreateShareCardModal: FC<CreateShareCardModalProps> = ({ open, onClose, materialId, milestone }) => {
  const { t, i18n } = useTranslation();
  const { materialsData } = useMaterialAll();
  const { createShareCard, createShareCardIsPending } = useCreateShareCard();

  const isMilestone = !!milestone;
  const [template, setTemplate] = useState<ShareCardTemplate>(isMilestone ? "Milestone" : "ThenVsNow");
  const [month, setMonth] = useState(thisMonth);
  const [year, setYear] = useState(thisYear);
  const recap = isRecap(template);
  const choosable = recap ? RECAP_METRICS : CARD_METRICS;
  const maxMaterials = recap ? MAX_RECAP_MATERIALS : MAX_MATERIALS;
  const [materialIds, setMaterialIds] = useState<string[]>([materialId]);
  const [metrics, setMetrics] = useState<Set<HistoryMetric>>(new Set(["MaterialTitle"]));
  const [showDisplayName, setShowDisplayName] = useState(false);
  const [hideExactNumbers, setHideExactNumbers] = useState(false);
  const [format, setFormat] = useState<CardFormat>("story");
  const [created, setCreated] = useState<{ card: IShareCard; image: File } | null>(null);

  const request: IShareCardCreate = useMemo(
    () => ({
      template,
      materialIds: isMilestone ? [materialId] : materialIds.slice(0, maxMaterials),
      visibleMetrics: choosable.filter((metric) => metrics.has(metric)),
      showDisplayName,
      hideExactNumbers,
      milestoneId: milestone?.id,
      period: template === "MonthlyRecap" ? month : template === "YearRecap" ? String(year) : undefined,
    }),
    [template, isMilestone, materialId, materialIds, maxMaterials, choosable, metrics, showDisplayName, hideExactNumbers, milestone?.id, month, year],
  );
  const { previewData } = useShareCardPreview(useDebounce(created ? null : request, 350));

  const url = created ? `${window.location.origin}${cardPagePath(created.card.slug)}` : "";

  const toggleMetric = (metric: HistoryMetric, on: boolean) =>
    setMetrics((current) => {
      const next = new Set(current);
      if (on) next.add(metric);
      else next.delete(metric);
      return next;
    });

  const toggleMaterial = (id: string, on: boolean) =>
    setMaterialIds((current) =>
      on ? (current.length < maxMaterials ? [...current, id] : current) : current.filter((x) => x !== id || x === materialId),
    );

  const create = async () => {
    try {
      const card = await createShareCard(request);
      const image = await fetchCardImage(card.slug, format, i18n.language);
      setCreated({ card, image });
    } catch {
      toast({ title: t("shareCards.creator.failed"), variant: "error" });
    }
  };

  // A second click: the share sheet needs a fresh tap, which the card's creation already used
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

  const close = () => {
    setCreated(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={isMilestone ? milestoneLabel(t, milestone) : t("shareCards.creator.title")}
      description={t("shareCards.creator.subtitle")}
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
            <Button variant="outline" onClick={close}>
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
            <a href={url} target="_blank" rel="noreferrer" className="truncate text-sm font-medium text-neutral-900 underline dark:text-white">
              {url}
            </a>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{t("shareCards.creator.revokeHint")}</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {!isMilestone && (
              <div className="flex flex-col gap-2 px-3">
                <div className="flex flex-wrap gap-1 rounded-full bg-neutral-100 p-1 text-xs dark:bg-neutral-800" role="radiogroup">
                  {CHOOSABLE.map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={template === value}
                      onClick={() => setTemplate(value)}
                      className={cn(
                        "flex-1 rounded-full px-3 py-1",
                        template === value ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white" : "text-neutral-500",
                      )}
                    >
                      {t(`shareCards.templates.${value}`)}
                    </button>
                  ))}
                </div>
                {template === "MonthlyRecap" && (
                  <label className="flex items-center justify-between gap-3 text-sm text-neutral-700 dark:text-neutral-200">
                    {t("shareCards.creator.month")}
                    <input
                      type="month"
                      value={month}
                      max={thisMonth()}
                      onChange={(e) => e.target.value && setMonth(e.target.value)}
                      className="rounded-lg border border-neutral-200 bg-transparent px-2 py-1 dark:border-neutral-700"
                    />
                  </label>
                )}
                {template === "YearRecap" && (
                  <label className="flex items-center justify-between gap-3 text-sm text-neutral-700 dark:text-neutral-200">
                    {t("shareCards.creator.year")}
                    <select
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      className="rounded-lg border border-neutral-200 bg-transparent px-2 py-1 dark:border-neutral-700"
                    >
                      {[0, 1, 2].map((back) => (
                        <option key={back} value={thisYear() - back}>
                          {thisYear() - back}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}

            <fieldset className="flex flex-col">
              <legend className="mb-1 px-3 text-xs uppercase tracking-wide text-neutral-500">{t("shareCards.creator.show")}</legend>
              {choosable.map((metric) => (
                <Toggle key={metric} label={metricLabel(t, metric)} checked={metrics.has(metric)} onChange={(on) => toggleMetric(metric, on)} />
              ))}
              <Toggle label={t("shareCards.creator.showName")} checked={showDisplayName} onChange={setShowDisplayName} />
              <Toggle label={t("shareCards.creator.hideNumbers")} checked={hideExactNumbers} onChange={setHideExactNumbers} />
            </fieldset>

            {!isMilestone && (materialsData?.length ?? 0) > 1 && (
              <fieldset className="flex flex-col">
                <legend className="mb-1 px-3 text-xs uppercase tracking-wide text-neutral-500">
                  {t("shareCards.creator.materials", { max: maxMaterials })}
                </legend>
                <div className="flex max-h-40 flex-col overflow-y-auto">
                  {materialsData!.map((material) => (
                    <Toggle
                      key={material.id}
                      label={material.title}
                      checked={materialIds.includes(material.id)}
                      onChange={(on) => material.id !== materialId && toggleMaterial(material.id, on)}
                    />
                  ))}
                </div>
              </fieldset>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

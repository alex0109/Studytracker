"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { LuChevronRight, LuFeather, LuFolder } from "react-icons/lu";
import { EmptyState, FieldSelect, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import {
  ESSAY_EXAMS,
  ESSAY_LANGUAGES,
  ESSAY_STATUSES,
  ESSAY_TASK_TYPES,
  EssayStatus,
  EssayTaskType,
  IEssayFilters,
  IEssayListItem,
  parseEssayFormat,
  useEssays,
} from "@/entities/essay";
import { NewEssayButton } from "@/features/essay/create-essay";

const ALL = "all";

const STATUS_STYLES: Record<EssayStatus, string> = {
  Draft: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  InReview: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Reviewed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

const EssayRow: FC<{ essay: IEssayListItem }> = ({ essay }) => {
  const { t, i18n } = useTranslation();
  const format = parseEssayFormat(essay.format);
  const meta = [
    essay.language ? t(`essays.languages.${essay.language}` as "essays.languages.de") : null,
    format ? `${ESSAY_EXAMS[format.exam].short} ${format.level}` : essay.level,
    t(`essays.taskTypes.${essay.taskType}`),
    t("essays.list.words", { count: essay.wordCount }),
  ].filter(Boolean);

  return (
    <li>
      <Link
        href={`/essays/${essay.id}`}
        className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium">{essay.title}</span>
            <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", STATUS_STYLES[essay.status])}>
              {t(`essays.statuses.${essay.status}`)}
            </span>
          </div>
          <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{meta.join(" · ")}</p>
          {essay.materialTitle && (
            <p className="flex items-center gap-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
              <LuFolder aria-hidden className="shrink-0" /> {essay.materialTitle}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          {essay.score != null && (
            <span className="text-lg font-semibold tabular-nums" aria-label={t("essays.list.score", { score: essay.score })}>
              {essay.score}
              <span className="text-xs font-normal text-neutral-500">/100</span>
            </span>
          )}
          <span className="text-xs text-neutral-500">
            {new Date(essay.updatedAt).toLocaleDateString(i18n.language, { day: "numeric", month: "short" })}
          </span>
        </div>
        <LuChevronRight aria-hidden className="shrink-0 text-neutral-400" />
      </Link>
    </li>
  );
};

// Every essay of the user, newest first, with filters by language, status and kind
export const EssayList: FC = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<IEssayFilters>({});
  const { essaysData, essaysIsPending, essaysError } = useEssays(filters);
  const filtered = !!(filters.language || filters.status || filters.taskType);

  if (isAxiosError(essaysError) && essaysError.response?.status === 404) {
    return <EmptyState icon={<LuFeather />} title={t("essays.list.unavailable")} />;
  }

  const select = (key: keyof IEssayFilters) => (value: string) =>
    setFilters((current) => ({ ...current, [key]: value === ALL ? undefined : value }));

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-2 sm:flex">
          <FieldSelect
            value={filters.language ?? ALL}
            onValueChange={select("language")}
            options={[
              { value: ALL, label: t("essays.list.allLanguages") },
              ...ESSAY_LANGUAGES.map((code) => ({ value: code, label: t(`essays.languages.${code}`) })),
            ]}
            className="sm:w-40"
          />
          <FieldSelect
            value={filters.status ?? ALL}
            onValueChange={select("status")}
            options={[
              { value: ALL, label: t("essays.list.allStatuses") },
              ...ESSAY_STATUSES.map((status: EssayStatus) => ({ value: status, label: t(`essays.statuses.${status}`) })),
            ]}
            className="sm:w-40"
          />
          <FieldSelect
            value={filters.taskType ?? ALL}
            onValueChange={select("taskType")}
            options={[
              { value: ALL, label: t("essays.list.allTypes") },
              ...ESSAY_TASK_TYPES.map((type: EssayTaskType) => ({ value: type, label: t(`essays.taskTypes.${type}`) })),
            ]}
            className="sm:w-44"
          />
        </div>
        {(essaysData?.length ?? 0) > 0 || filtered ? <NewEssayButton className="shrink-0" /> : null}
      </div>

      {essaysIsPending ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (essaysData?.length ?? 0) === 0 ? (
        filtered ? (
          <EmptyState icon={<LuFeather />} title={t("essays.list.nothingFound")} />
        ) : (
          <EmptyState
            icon={<LuFeather />}
            title={t("essays.list.emptyTitle")}
            text={t("essays.list.emptyText")}
            action={<NewEssayButton className="mt-2">{t("essays.list.first")}</NewEssayButton>}
          />
        )
      ) : (
        <ul className="flex flex-col gap-2">
          {essaysData!.map((essay) => (
            <EssayRow key={essay.id} essay={essay} />
          ))}
        </ul>
      )}
    </div>
  );
};

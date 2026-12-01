"use client";

import { FC, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LuFeather, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import { FieldSelect, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { ESSAY_LANGUAGES, EssayCriterionName, ruleLabelKey, useEssayStats } from "@/entities/essay";

const ALL = "all";
const CRITERIA: { key: EssayCriterionName; color: string }[] = [
  { key: "TaskResponse", color: "#8b5cf6" },
  { key: "Coherence", color: "#0ea5e9" },
  { key: "Vocabulary", color: "#f59e0b" },
  { key: "Grammar", color: "#10b981" },
];

// Essays over time: every review's score per criterion, how many essays, the mistakes that come most and whether
// they come less. Read from the reviews
export const EssayProgress: FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState<string>(ALL);
  const { statsData, statsIsPending } = useEssayStats(language === ALL ? undefined : language);

  if (statsIsPending) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    );
  }
  if (!statsData || statsData.points.length === 0) {
    return compact ? null : (
      <section className="w-full max-w-3xl rounded-3xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-500 dark:border-neutral-700">
        <p className="flex items-center gap-2 font-medium text-neutral-700 dark:text-neutral-200">
          <LuFeather aria-hidden /> {t("essays.stats.title")}
        </p>
        <p className="mt-1">{t("essays.stats.empty")}</p>
      </section>
    );
  }

  const data = statsData.points.map((point) => ({
    date: new Date(point.reviewedAt).toLocaleDateString(i18n.language, { day: "numeric", month: "short" }),
    overall: point.score,
    ...point.criteria,
  }));
  const languages = statsData.languages.map((x) => x.language);

  return (
    <section aria-label={t("essays.stats.title")} className="flex w-full max-w-3xl flex-col gap-4 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg! font-semibold!">
            <LuFeather aria-hidden /> {t("essays.stats.title")}
          </h2>
          <p className="text-sm text-neutral-500">
            {t("essays.stats.counts", { count: statsData.essays, reviewed: statsData.reviewedEssays })}
          </p>
        </div>
        {languages.length > 1 && (
          <FieldSelect
            value={language}
            onValueChange={setLanguage}
            options={[
              { value: ALL, label: t("essays.list.allLanguages") },
              ...ESSAY_LANGUAGES.filter((code) => languages.includes(code)).map((code) => ({ value: code, label: t(`essays.languages.${code}`) })),
            ]}
            className="sm:w-44"
          />
        )}
      </div>

      <div className={cn("w-full", compact ? "h-44" : "h-64")}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ stroke: "currentColor", strokeOpacity: 0.2 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  // Dark in both themes, so the light text always reads on it, like the material history chart
                  <div className="rounded-xl bg-neutral-900 px-3 py-2 text-xs text-white shadow-lg ring-1 ring-white/10">
                    <p className="mb-1 text-neutral-400">{label}</p>
                    <ul className="flex flex-col gap-0.5">
                      {payload.map((item) => (
                        <li key={String(item.dataKey)} className="flex items-center gap-2">
                          <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-full"
                            // The overall line takes the text colour, so on the dark box it is white
                            style={{ backgroundColor: item.dataKey === "overall" ? "#fafafa" : item.color }}
                          />
                          <span className={cn("flex-1", item.dataKey === "overall" ? "font-medium" : "text-neutral-300")}>{item.name}</span>
                          <span className="font-medium tabular-nums">{item.value}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              }
            />
            {!compact && <Legend />}
            <Line type="monotone" dataKey="overall" name={t("essays.drafts.overall")} stroke="currentColor" strokeWidth={3} dot />
            {!compact &&
              CRITERIA.map(({ key, color }) => (
                <Line key={key} type="monotone" dataKey={key} name={t(`notes.essay.criteria.${key}`)} stroke={color} strokeWidth={1.5} dot={false} />
              ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-neutral-500">{t("essays.stats.estimate")}</p>

      {!compact && statsData.topMistakes.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">{t("essays.stats.topMistakes")}</h3>
          <ul className="flex flex-col gap-1.5">
            {statsData.topMistakes.map((mistake) => {
              const fewer = mistake.last30Days < mistake.previous30Days;
              const more = mistake.last30Days > mistake.previous30Days;
              return (
                <li key={mistake.ruleCode} className="flex items-center justify-between gap-3 text-sm">
                  <span>{t(ruleLabelKey(mistake.ruleCode) as "essays.rules.other")}</span>
                  <span className="flex items-center gap-2 tabular-nums text-neutral-600 dark:text-neutral-300">
                    {t("essays.stats.times", { count: mistake.total })}
                    {fewer && <LuTrendingDown aria-label={t("essays.stats.fewer")} className="text-emerald-600" />}
                    {more && <LuTrendingUp aria-label={t("essays.stats.more")} className="text-rose-600" />}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};

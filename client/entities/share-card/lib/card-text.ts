import type { TFunction } from "i18next";
import type { HistoryMetric, IMetricValue } from "../model";

// How a number reads on a card: exact, or the step it reached ("100+") when exact numbers are hidden
export const formatMetric = (t: TFunction, locale: string, key: HistoryMetric, value: IMetricValue | null | undefined) => {
  if (!value) return "";
  const exact = value.value ?? null;
  const step = value.atLeast ?? 0;
  const number = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 0 });

  if (key === "TimeSpent") {
    if (exact === null) return t("shareCards.values.hoursAtLeast", { hours: number(step / 3600) });
    const minutes = Math.max(exact > 0 ? 1 : 0, Math.round(exact / 60));
    return minutes >= 60
      ? t("shareCards.values.hours", { hours: Math.floor(minutes / 60), minutes: minutes % 60 })
      : t("shareCards.values.minutes", { minutes });
  }

  if (key === "Mastery") return exact === null ? `${number(step)}%+` : `${number(exact)}%`;

  return exact === null ? `${number(step)}+` : number(exact);
};

export const metricLabel = (t: TFunction, key: HistoryMetric) => t(`shareCards.metrics.${key}`);

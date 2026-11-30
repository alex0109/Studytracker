"use client";

import { FC } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useTranslation } from "@/shared/i18n";
import { useTheme } from "@/shared/theme";
import type { IMaterialHistoryDay } from "@/entities/material-history";
import { masterySeries, parseDay } from "../lib/history";
import { Section } from "./section";

// How much of the material is mastered, day after day of study
export const MasteryCurve: FC<{ days: IMaterialHistoryDay[] }> = ({ days }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const data = masterySeries(days);
  const label = (date: string) =>
    parseDay(date).toLocaleDateString(i18n.language, { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <Section title={t("materialHistory.mastery.title")} subtitle={t("materialHistory.mastery.subtitle")}>
      {data.length < 2 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("materialHistory.mastery.soon")}</p>
      ) : (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
              <CartesianGrid stroke={dark ? "#262626" : "#e5e5e5"} vertical={false} />
              <XAxis dataKey="date" tickFormatter={label} tick={{ fontSize: 11, fill: dark ? "#a3a3a3" : "#737373" }} minTickGap={24} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: dark ? "#a3a3a3" : "#737373" }} />
              <Tooltip
                cursor={{ stroke: dark ? "#525252" : "#d4d4d4" }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    // Dark in both themes, so the light text always reads on it
                    <div className="rounded-xl bg-neutral-900 px-3 py-2 text-xs text-white shadow-lg ring-1 ring-white/10">
                      <p className="text-neutral-400">{label(String(payload[0].payload.date))}</p>
                      <p className="font-medium">
                        {t("materialHistory.mastery.title")}: {payload[0].value}%
                      </p>
                    </div>
                  ) : null
                }
              />
              <Area
                type="stepAfter"
                dataKey="mastery"
                stroke={dark ? "#fafafa" : "#171717"}
                fill={dark ? "#fafafa" : "#171717"}
                fillOpacity={0.08}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Section>
  );
};

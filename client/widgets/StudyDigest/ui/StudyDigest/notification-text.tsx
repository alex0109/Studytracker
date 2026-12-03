"use client";

import { FC } from "react";
import { INotification, NotificationTypeEnum } from "@/entities/notification";
import { useTranslation } from "@/shared/i18n";
import { formatIsoDate } from "@/shared/lib";

const SHORT_DAY = { day: "numeric", month: "short" } as const;

// What a reminder in the inbox says, by its kind
export const NotificationText: FC<{ item: INotification }> = ({ item }) => {
  const { t, i18n } = useTranslation();

  switch (item.type) {
    case NotificationTypeEnum.DailyReview:
      return item.data.dueWords > 0 || !item.data.dueQuestions
        ? t("digest.inbox.daily", { count: item.data.dueWords })
        : t("digest.inbox.dailyQuestions", { count: item.data.dueQuestions });
    case NotificationTypeEnum.StreakAtRisk:
      // Only a group was waiting: no streak of the user's own to speak of
      return item.data.streakDays > 0
        ? t("digest.inbox.streak", { count: item.data.streakDays })
        : t("digest.inbox.groupWaiting", { name: item.data.groups?.[0]?.name ?? "" });
    case NotificationTypeEnum.WeeklyDigest:
      return t("digest.inbox.weekly", {
        range: `${formatIsoDate(item.data.from, i18n.language, SHORT_DAY)} – ${formatIsoDate(item.data.to, i18n.language, SHORT_DAY)}`,
      });
    case NotificationTypeEnum.GroupDigest:
      return t("digest.inbox.groupDigest", { count: item.data.groups.length, name: item.data.groups[0]?.name ?? "" });
    case NotificationTypeEnum.Nudge:
      return t("digest.inbox.nudge", {
        from: item.data.from,
        group: item.data.groupName,
        phrase: t(`groups.nudge.phrases.${item.data.phrase}`),
      });
    case NotificationTypeEnum.WeeklyRanking: {
      const first = item.data.groups[0];
      return item.data.groups.length === 1 && first
        ? t("digest.inbox.weeklyRankingOne", { name: first.name, rank: first.rank, members: first.members })
        : t("digest.inbox.weeklyRanking", { count: item.data.groups.length });
    }
  }
};

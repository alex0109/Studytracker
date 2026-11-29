import type { TFunction } from "i18next";
import type { IMilestone } from "../model";

// One sentence per milestone, in the reader's language
export const milestoneLabel = (t: TFunction, milestone: IMilestone): string => {
  const count = milestone.threshold;

  switch (milestone.type) {
    case "FirstSession":
      return t("materialHistory.milestones.FirstSession");
    case "ActiveDays":
      return t("materialHistory.milestones.ActiveDays", { count });
    case "WordsAdded":
      return t("materialHistory.milestones.WordsAdded", { count });
    case "WordsLearned":
      return t("materialHistory.milestones.WordsLearned", { count });
    case "Essays":
      return count === 1 ? t("materialHistory.milestones.FirstEssay") : t("materialHistory.milestones.Essays", { count });
    case "Mastery":
      return t("materialHistory.milestones.Mastery", { percent: count });
    case "Streak":
      return t("materialHistory.milestones.Streak", { count });
    case "Returned":
      return t("materialHistory.milestones.Returned");
    case "Completed":
      return t("materialHistory.milestones.Completed");
  }
};

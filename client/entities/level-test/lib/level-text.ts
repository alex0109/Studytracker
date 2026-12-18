import type { TFunction } from "i18next";
import { ILevelTestTopic } from "../model";

// "B1" or "B1, closer to B2" in the interface language
export const levelLabel = (t: TFunction, level: string, closerTo?: string | null) =>
  closerTo ? t("levelTest.closerTo", { level, closer: closerTo }) : level;

export const topicName = (topic: ILevelTestTopic, language: string) =>
  topic.names[language] ?? topic.names["en-GB"] ?? topic.key;

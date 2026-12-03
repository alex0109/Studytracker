// Same values as backend NotificationType
export enum NotificationTypeEnum {
  DailyReview = "DailyReview",
  StreakAtRisk = "StreakAtRisk",
  WeeklyDigest = "WeeklyDigest",
  GroupDigest = "GroupDigest",
  WeeklyRanking = "WeeklyRanking",
  Nudge = "Nudge",
}

export interface IDictionaryDue {
  dictionaryId: string;
  materialId: string;
  title: string;
  due: number;
  new: number;
}

export interface IDailyReviewData {
  dueWords: number;
  newWords: number;
  dictionaries: IDictionaryDue[];
  // Missing in reminders saved before questions had repetition
  dueQuestions?: number;
}

export interface IGroupWaiting {
  groupId: string;
  name: string;
  active: number;
  expected: number;
  streak: number;
}

export interface IStreakAtRiskData {
  // 0 when only groups were waiting
  streakDays: number;
  groups?: IGroupWaiting[] | null;
}

export interface IGroupDigestItem {
  groupId: string;
  name: string;
  joined: string[];
  groupStreak: number | null;
  groupStreakKept: boolean | null;
  rank: number | null;
  rankChange: number | null;
}

export interface IGroupDigestData {
  groups: IGroupDigestItem[];
}

// A fixed phrase from another member of a group
export interface INudgeData {
  groupId: string;
  groupName: string;
  from: string;
  phrase: "NotYet" | "GroupWaits" | "FiveMinutes";
}

export interface IWeeklyRankingData {
  from: string;
  to: string;
  groups: { groupId: string; name: string; rank: number; members: number; points: number; leader: string | null }[];
}

export interface IWeeklyDigestData {
  from: string;
  to: string;
  studyDays: number;
  streakDays: number;
  attempts: number;
  answers: number;
  accuracy: number | null;
  previousAccuracy: number | null;
  averageScore: number | null;
  reviews: number;
  weakestTopics: { name: string; accuracy: number; answers: number }[];
}

// Made by background jobs; texts are built here from type and data
export type INotification =
  | { id: string; type: NotificationTypeEnum.DailyReview; periodKey: string; data: IDailyReviewData; createdAt: string; readAt?: string | null }
  | { id: string; type: NotificationTypeEnum.StreakAtRisk; periodKey: string; data: IStreakAtRiskData; createdAt: string; readAt?: string | null }
  | { id: string; type: NotificationTypeEnum.WeeklyDigest; periodKey: string; data: IWeeklyDigestData; createdAt: string; readAt?: string | null }
  | { id: string; type: NotificationTypeEnum.GroupDigest; periodKey: string; data: IGroupDigestData; createdAt: string; readAt?: string | null }
  | { id: string; type: NotificationTypeEnum.WeeklyRanking; periodKey: string; data: IWeeklyRankingData; createdAt: string; readAt?: string | null }
  | { id: string; type: NotificationTypeEnum.Nudge; periodKey: string; data: INudgeData; createdAt: string; readAt?: string | null };

export interface ITodayDigest {
  localDate: string;
  dueWords: number;
  newWords: number;
  dueQuestions?: number;
  dictionaries: IDictionaryDue[];
  streakDays: number;
  studiedToday: boolean;
  streakAtRisk: boolean;
}

export interface INotificationFeed {
  today: ITodayDigest;
  notifications: INotification[];
  unreadCount: number;
}

export interface INotificationSettings {
  timeZone: string | null;
  language: string;
  email: string | null;
  emailDailyReminder: boolean;
  emailWeeklyDigest: boolean;
  emailStreakReminder: boolean;
  // Sent only while a Telegram chat is connected
  telegramDailyReminder: boolean;
  telegramWeeklyDigest: boolean;
  telegramStreakReminder: boolean;
  // The morning digest of the user's groups and Monday's places
  telegramGroups: boolean;
  // Phrases from other members of the user's groups
  allowNudges: boolean;
}

export type INotificationSettingsUpdate = Partial<Omit<INotificationSettings, "email">>;

export interface ITelegramStatus {
  // The bot is set up on the server; without it Telegram isn't offered
  available: boolean;
  connected: boolean;
  // Connected, but the bot is blocked in Telegram: nothing arrives until it is opened again
  blocked: boolean;
  linkedAt: string | null;
}

// Opens the bot with a one-time token that works for a few minutes
export interface ITelegramLink {
  url: string;
  expiresAt: string;
}

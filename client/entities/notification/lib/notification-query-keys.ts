export const notificationKeys = {
  all: ["notifications"] as const,

  feed: () => [...notificationKeys.all, "feed"] as const,

  settings: () => [...notificationKeys.all, "settings"] as const,

  // The connected Telegram chat, the reminders' other channel
  telegram: () => [...notificationKeys.all, "telegram"] as const,
};

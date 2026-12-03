import axios from "axios";
import {
  INotificationFeed,
  INotificationSettings,
  INotificationSettingsUpdate,
  ITelegramLink,
  ITelegramStatus,
} from "../model";

const base = () => `${process.env.NEXT_PUBLIC_API_HTTP}/notifications`;
const auth = (token: string | undefined) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getNotificationFeed = async (
  token: string | undefined,
): Promise<INotificationFeed> =>
  (await axios.get(base(), auth(token))).data;

export const getNotificationSettings = async (
  token: string | undefined,
): Promise<INotificationSettings> =>
  (await axios.get(`${base()}/settings`, auth(token))).data;

export const updateNotificationSettings = async (
  token: string | undefined,
  body: INotificationSettingsUpdate,
): Promise<INotificationSettings> =>
  (await axios.put(`${base()}/settings`, body, auth(token))).data;

export const markNotificationRead = async (
  token: string | undefined,
  notificationId: string,
): Promise<void> => {
  await axios.post(`${base()}/${notificationId}/read`, {}, auth(token));
};

export const markAllNotificationsRead = async (
  token: string | undefined,
): Promise<void> => {
  await axios.post(`${base()}/read-all`, {}, auth(token));
};

// Removed from the feed for good; the same reminder isn't sent again for its day
export const dismissNotification = async (token: string | undefined, notificationId: string): Promise<void> => {
  await axios.delete(`${base()}/${notificationId}`, auth(token));
};

export const dismissAllNotifications = async (token: string | undefined): Promise<void> => {
  await axios.delete(base(), auth(token));
};

// Telegram, the other channel of the reminders
const telegramBase = () => `${process.env.NEXT_PUBLIC_API_HTTP}/telegram`;

export const getTelegramStatus = async (token: string | undefined): Promise<ITelegramStatus> =>
  (await axios.get(telegramBase(), auth(token))).data;

export const createTelegramLink = async (token: string | undefined): Promise<ITelegramLink> =>
  (await axios.post(`${telegramBase()}/link`, {}, auth(token))).data;

export const unlinkTelegram = async (token: string | undefined): Promise<void> => {
  await axios.delete(telegramBase(), auth(token));
};

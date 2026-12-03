import { isAxiosError } from "axios";
import { GroupRefusalCode } from "../model";

export const buildInviteUrl = (token: string) => `${window.location.origin}/join/${token}`;

// Telegram's own share page: the user picks the chat, nothing goes through Studytracker
export const telegramShareUrl = (url: string, text: string) =>
  `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;

// The code of a refused group action; "not_found" for a link that no longer works or a group one isn't in
export const groupErrorCode = (error: unknown): GroupRefusalCode | "not_found" | null => {
  if (!isAxiosError(error)) return null;
  if (error.response?.status === 404) return "not_found";

  const code = (error.response?.data as { code?: unknown } | undefined)?.code;
  return typeof code === "string" ? (code as GroupRefusalCode) : null;
};

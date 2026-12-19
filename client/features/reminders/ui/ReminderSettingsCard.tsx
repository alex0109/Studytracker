"use client";

import { FC, useState } from "react";
import { LuBellRing } from "react-icons/lu";
import { useNotificationSettings, useTelegramStatus } from "@/entities/notification";
import { useStudyGroups } from "@/entities/study-group";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { SaveStatus } from "@/shared/ui";
import { useReminderSettingsUpdate } from "../hooks/useReminderSettingsUpdate";
import { TelegramConnect } from "./TelegramConnect";

const OPTIONS = [
  { email: "emailDailyReminder", telegram: "telegramDailyReminder", key: "daily" },
  { email: "emailStreakReminder", telegram: "telegramStreakReminder", key: "streak" },
  { email: "emailWeeklyDigest", telegram: "telegramWeeklyDigest", key: "weekly" },
] as const;

interface SwitchProps {
  checked: boolean;
  label: string;
  disabled: boolean;
  onChange: () => void;
}

const Switch: FC<SwitchProps> = ({ checked, label, disabled, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={cn(
      "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50",
      checked ? "bg-emerald-600" : "bg-neutral-300 dark:bg-neutral-700",
    )}
  >
    <span
      className={cn(
        "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
        checked && "translate-x-5",
      )}
    />
  </button>
);

// Nothing is sent until the user switches a kind on, per channel. Telegram shows up once the bot is set up
export const ReminderSettingsCard: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const { user } = useSession();
  const [waiting, setWaiting] = useState(false);
  const { settingsData } = useNotificationSettings();
  const { telegramData } = useTelegramStatus(waiting);
  const { groupsData } = useStudyGroups();
  const inGroups = (groupsData?.length ?? 0) > 0;
  const { updateSettings, updateSettingsIsPending, updateSettingsIsError } = useReminderSettingsUpdate();

  const timeZoneReady = !!settingsData?.timeZone;
  const email = settingsData?.email ?? user?.email;
  const telegramOn = !!telegramData?.available;
  const telegramReady = telegramOn && telegramData.connected && !telegramData.blocked;
  const disabled = !timeZoneReady || updateSettingsIsPending;

  return (
    <section
      id="reminders"
      className={cn(
        "flex flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg text-amber-700 dark:bg-amber-950 dark:text-amber-300"
        >
          <LuBellRing />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-base! font-semibold! text-neutral-900 dark:text-neutral-50">
            {t(telegramOn ? "digest.settings.titleChannels" : "digest.settings.title")}
          </h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("digest.settings.text")}</p>
        </div>
        {/* Every switch saves at once; this says it is on its way */}
        <SaveStatus isPending={updateSettingsIsPending} isError={updateSettingsIsError} className="mt-2.5" />
      </header>

      <ul className="flex flex-col gap-3">
        {/* Column names only when there is more than one channel */}
        {telegramReady && (
          <li aria-hidden className="flex justify-end gap-3 text-[0.7rem] font-medium uppercase tracking-wide text-neutral-500">
            {/* Centred over the switch even when the word is wider than it */}
            <span className="flex w-11 justify-center whitespace-nowrap">Email</span>
            <span className="flex w-11 justify-center whitespace-nowrap">Telegram</span>
          </li>
        )}
        {OPTIONS.map(({ email: emailField, telegram: telegramField, key }) => {
          const title = t(`digest.settings.${key}.title`);

          return (
            <li key={key} className="flex items-center justify-between gap-4">
              <span className="flex flex-col">
                <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{title}</span>
                <span className="text-xs text-neutral-500">{t(`digest.settings.${key}.text`)}</span>
              </span>
              <span className="flex shrink-0 gap-3">
                <Switch
                  checked={settingsData?.[emailField] ?? false}
                  label={`${title}: Email`}
                  disabled={disabled}
                  onChange={() => updateSettings({ [emailField]: !settingsData?.[emailField] })}
                />
                {telegramReady && (
                  <Switch
                    checked={settingsData?.[telegramField] ?? false}
                    label={`${title}: Telegram`}
                    disabled={disabled}
                    onChange={() => updateSettings({ [telegramField]: !settingsData?.[telegramField] })}
                  />
                )}
              </span>
            </li>
          );
        })}
        {/* Groups talk in Telegram only: a morning digest and Monday's places, for members of groups */}
        {telegramReady && (
          <li className="flex items-center justify-between gap-4">
            <span className="flex flex-col">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("digest.settings.groups.title")}</span>
              <span className="text-xs text-neutral-500">{t("digest.settings.groups.text")}</span>
            </span>
            <span className="flex shrink-0 gap-3">
              <span aria-hidden className="w-11" />
              <Switch
                checked={settingsData?.telegramGroups ?? false}
                label={`${t("digest.settings.groups.title")}: Telegram`}
                disabled={disabled}
                onChange={() => updateSettings({ telegramGroups: !settingsData?.telegramGroups })}
              />
            </span>
          </li>
        )}
        {/* Only for someone in a group: phrases other members may send, in the feed and in Telegram */}
        {inGroups && (
          <li className="flex items-center justify-between gap-4">
            <span className="flex flex-col">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("digest.settings.nudges.title")}</span>
              <span className="text-xs text-neutral-500">{t("digest.settings.nudges.text")}</span>
            </span>
            <span className="flex shrink-0 gap-3">
              {telegramReady && <span aria-hidden className="w-11" />}
              <Switch
                checked={settingsData?.allowNudges ?? true}
                label={t("digest.settings.nudges.title")}
                disabled={disabled}
                onChange={() => updateSettings({ allowNudges: !(settingsData?.allowNudges ?? true) })}
              />
            </span>
          </li>
        )}
      </ul>

      {telegramOn && <TelegramConnect status={telegramData} onWaitingChange={setWaiting} />}

      <p className="text-xs text-neutral-500">
        {email ? t("digest.settings.consent", { email }) : t("digest.settings.noEmail")}
      </p>
    </section>
  );
};

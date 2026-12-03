"use client";

import { FC, useState } from "react";
import { isAxiosError } from "axios";
import { LuUsers } from "react-icons/lu";
import { InviteLink, StreakModeChoice, StreakModeEnum } from "@/entities/study-group";
import { useProfile } from "@/entities/profile";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { Modal, Spinner } from "@/shared/ui";
import { useGroupCreate } from "../model/useGroupCreate";

interface CreateGroupModalProps {
  materialId: string;
  materialTitle: string;
  open: boolean;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/15 dark:border-neutral-700 dark:bg-neutral-900";

// One small window: a name, how streaks count, and then the link to send
export const CreateGroupModal: FC<CreateGroupModalProps> = ({ materialId, materialTitle, open, onClose }) => {
  const { t } = useTranslation();
  const { profileData } = useProfile();
  const { createGroup, createdGroup, createGroupIsPending, createGroupError, resetCreate } = useGroupCreate();
  const [name, setName] = useState(materialTitle.slice(0, 40));
  const [mode, setMode] = useState(StreakModeEnum.Individual);
  const [nickname, setNickname] = useState("");

  const needsNickname = !!profileData && !profileData.nickname;
  // The server's own words for a nickname it refuses: the same rules as for the library
  const nicknameError =
    isAxiosError(createGroupError) && createGroupError.response?.status === 400 ? t("groups.nickname.invalid") : null;

  const close = () => {
    onClose();
    // After the window closed, so it doesn't flash the form again
    setTimeout(resetCreate, 200);
  };

  const submit = () =>
    createGroup({
      materialId,
      name: name.trim() || undefined,
      streakMode: mode,
      nickname: needsNickname ? nickname.trim() : undefined,
    });

  if (createdGroup) {
    return (
      <Modal
        open={open}
        onClose={close}
        size="md"
        tone="success"
        icon={<LuUsers />}
        title={t("groups.create.doneTitle")}
        description={t("groups.create.doneText")}
        footer={
          <Button size="lg" onClick={close}>
            {t("common.done")}
          </Button>
        }
      >
        <InviteLink inviteToken={createdGroup.inviteToken} groupName={createdGroup.name} />
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      size="md"
      icon={<LuUsers />}
      title={t("groups.create.title")}
      description={t("groups.create.text")}
      footer={
        <>
          <Button size="lg" variant="outline" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button
            size="lg"
            disabled={createGroupIsPending || (needsNickname && nickname.trim().length < 2)}
            onClick={submit}
          >
            {createGroupIsPending && <Spinner />}
            {t("groups.create.submit")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("groups.create.name")}</span>
          <input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} className={inputClass} />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("groups.mode.label")}</span>
          <StreakModeChoice value={mode} onChange={setMode} />
        </div>

        {needsNickname && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{t("groups.nickname.label")}</span>
            <input
              value={nickname}
              maxLength={40}
              autoComplete="nickname"
              onChange={(event) => setNickname(event.target.value)}
              className={inputClass}
            />
            <span className={nicknameError ? "text-xs text-red-600 dark:text-red-400" : "text-xs text-neutral-500"}>
              {nicknameError ?? t("groups.nickname.hint")}
            </span>
          </label>
        )}
      </div>
    </Modal>
  );
};

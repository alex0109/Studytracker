"use client";

import { FC, ReactNode, useState } from "react";
import { LuHeadphones, LuLibrary, LuLockOpen, LuTrash2 } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { MaterialDeleteModal } from "@/features/material/delete-material";
import { MaterialShareModal } from "@/features/material/share-material";
import { SubmitToLibraryModal } from "@/features/library/send-library-request";
import { UnlockMaterialModal } from "@/features/material/unlock-material";

interface MaterialActionsProps {
  materialId: string;
  // A library copy goes back only through its own library material
  isFromLibrary?: boolean;
  // A locked library copy is shared through the library, and can be made the learner's own
  isLocked?: boolean;
  isPodcastOpen: boolean;
  onTogglePodcast: () => void;
  // Built by the page, each already an icon + its own window
  deadlineAction: ReactNode;
  groupAction?: ReactNode;
}

const iconButton = "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white";

// Secondary actions, each a bare icon that opens a short window: nothing shouts, nothing is lost.
// The destructive one keeps its red; the rest stay quiet
export const MaterialActions: FC<MaterialActionsProps> = ({
  materialId,
  isFromLibrary,
  isLocked,
  isPodcastOpen,
  onTogglePodcast,
  deadlineAction,
  groupAction,
}) => {
  const { t } = useTranslation();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);

  return (
    <div
      role="group"
      aria-label={t("materials.actionsLabel")}
      className="flex flex-wrap items-center justify-center gap-1"
    >
      {deadlineAction}

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onTogglePodcast}
        aria-pressed={isPodcastOpen}
        aria-label={t("podcast.title")}
        title={t("podcast.title")}
        className={cn(
          iconButton,
          isPodcastOpen && "bg-violet-50 text-violet-800 hover:text-violet-900 dark:bg-violet-950/50 dark:text-violet-200",
        )}
      >
        <LuHeadphones aria-hidden className="size-5" />
      </Button>

      {groupAction}

      {!isLocked && <MaterialShareModal materialId={materialId} iconOnly />}

      {!isFromLibrary && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setLibraryOpen(true)}
          aria-label={t("library.sendMaterial")}
          title={t("library.sendMaterial")}
          className={iconButton}
        >
          <LuLibrary aria-hidden className="size-5" />
        </Button>
      )}

      {isLocked && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setUnlockOpen(true)}
          aria-label={t("library.copy.unlockMenu")}
          title={t("library.copy.unlockMenu")}
          className={iconButton}
        >
          <LuLockOpen aria-hidden className="size-5" />
        </Button>
      )}

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setDeleteOpen(true)}
        aria-label={t("materials.delete")}
        title={t("materials.delete")}
        className="text-red-500 hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
      >
        <LuTrash2 aria-hidden className="size-5" />
      </Button>

      <MaterialDeleteModal id={materialId} open={deleteOpen} setOpen={setDeleteOpen} />
      <SubmitToLibraryModal open={libraryOpen} setOpen={setLibraryOpen} materialId={materialId} />
      {isLocked && <UnlockMaterialModal materialId={materialId} open={unlockOpen} setOpen={setUnlockOpen} />}
    </div>
  );
};

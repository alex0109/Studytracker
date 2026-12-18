"use client";

import { FC, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuAlarmClock, LuTimer } from "react-icons/lu";
import { Button, toast } from "@/shared/radix-ui";
import { ConfirmModal } from "@/shared/ui";
import { cn, logExceptionError } from "@/shared/lib";
import { useSession } from "@/shared/context";
import { useMarkStudyFocus } from "@/shared/hooks";
import { useTranslation } from "@/shared/i18n";
import { essayKeys, IEssay, startEssayExam } from "@/entities/essay";

const clock = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

interface ExamBarProps {
  essay: IEssay;
  remainingMs: number | null;
  totalMs: number | null;
}

// Exam mode: before, a button that explains what changes; during, the countdown of the server's timer
export const ExamBar: FC<ExamBarProps> = ({ essay, remainingMs, totalMs }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();
  // A running exam is a test: nothing should distract from it
  useMarkStudyFocus(remainingMs !== null && remainingMs > 0);
  const [asking, setAsking] = useState(false);
  const locks = essay.examOnExpiry === "Lock";

  const start = useMutation({
    mutationFn: () => startEssayExam(token, essay.id, essay.draft.id),
    onSuccess: (updated) => {
      // The editor keeps its own text; only the timer and flags come from the answer
      queryClient.setQueryData<IEssay>(essayKeys.detail(essay.id), (old) =>
        old ? { ...updated, draft: { ...old.draft, examStartedAt: updated.draft.examStartedAt, examEndsAt: updated.draft.examEndsAt } } : updated,
      );
      setAsking(false);
    },
    onError: (error) => {
      logExceptionError(error, { section: "essays/:id/drafts/:draftId/exam", userID: user?.id });
      toast({ title: `❌${t("essays.exam.startError")}`, variant: "error" });
    },
  });

  if (remainingMs === null) {
    return (
      <>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setAsking(true)}>
          <LuTimer aria-hidden /> {t("essays.exam.start", { count: essay.timeLimitMinutes ?? 0 })}
        </Button>
        <ConfirmModal
          open={asking}
          onClose={() => setAsking(false)}
          onConfirm={() => start.mutate()}
          pending={start.isPending}
          tone="neutral"
          icon={<LuTimer />}
          title={t("essays.exam.confirmTitle")}
          description={`${t("essays.exam.confirmText", { count: essay.timeLimitMinutes ?? 0 })} ${locks ? t("essays.exam.locks") : t("essays.exam.overtime")}`}
          confirmText={t("essays.exam.confirm")}
        />
      </>
    );
  }

  const expired = remainingMs === 0;
  const urgent = remainingMs < 5 * 60 * 1000;

  return (
    <div
      role="timer"
      aria-live={urgent ? "assertive" : "off"}
      className={cn(
        "sticky top-24 z-10 flex flex-col gap-2 rounded-2xl border p-3 shadow-sm",
        expired || urgent
          ? "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40"
          : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <LuAlarmClock aria-hidden /> {t("essays.exam.active")}
        </span>
        <span className="text-xl font-semibold tabular-nums" aria-label={t("essays.exam.remaining")}>
          {clock(remainingMs)}
        </span>
      </div>
      {totalMs && (
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <div
            className={cn("h-full rounded-full", urgent ? "bg-rose-500" : "bg-violet-500")}
            style={{ width: `${Math.min(100, (remainingMs / totalMs) * 100)}%` }}
          />
        </div>
      )}
      {expired && <p className="text-sm text-rose-800 dark:text-rose-200">{locks ? t("essays.exam.timeUpLocked") : t("essays.exam.timeUpOvertime")}</p>}
    </div>
  );
};

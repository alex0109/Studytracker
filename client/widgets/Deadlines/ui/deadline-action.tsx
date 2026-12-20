"use client";

import { FC, useState } from "react";
import { LuCalendarClock } from "react-icons/lu";
import { useDeadlinePlan } from "@/entities/deadline";
import { Button } from "@/shared/radix-ui";
import { Modal } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { DeadlinePlanCard } from "./deadline-plan-card";

// A solid dot that echoes the card's urgency colours: red when close, amber within a week
const dotTone = (daysLeft: number) => {
  if (daysLeft < 0) return "bg-neutral-400";
  if (daysLeft <= 3) return "bg-rose-500";
  if (daysLeft <= 7) return "bg-amber-500";
  return "bg-emerald-500";
};

// One icon in the material's action row: opens a window that explains the deadline and lets you
// pick or change the date, with today's plan under it. A dot marks a date already set
export const DeadlineAction: FC<{ materialId: string }> = ({ materialId }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { deadlinePlanData: plan } = useDeadlinePlan(materialId);

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={t("deadline.title")}
        title={t("deadline.title")}
        className="relative text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <LuCalendarClock aria-hidden className="size-5" />
        {plan && (
          <span aria-hidden className={`absolute right-1 top-1 size-2 rounded-full ${dotTone(plan.daysLeft)}`} />
        )}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="md"
        icon={<LuCalendarClock />}
        title={t("deadline.title")}
        description={t("deadline.about")}
      >
        <div className="py-1">
          <DeadlinePlanCard materialId={materialId} />
        </div>
      </Modal>
    </>
  );
};

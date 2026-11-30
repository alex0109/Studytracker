"use client";

import { useEffect, useState } from "react";
import { IEssay, IEssayDraft } from "@/entities/essay";

// The countdown of an exam draft. The end is the server's; the device's clock only ticks, corrected by the
// difference to the server's clock at the last answer, so a wrong device time changes nothing
export const useExamClock = (essay: IEssay, draft: IEssayDraft) => {
  const [offset] = useState(() => Date.parse(essay.serverTime) - Date.now());
  const [now, setNow] = useState(() => Date.now() + offset);
  const endsAt = draft.examEndsAt ? Date.parse(draft.examEndsAt) : null;

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(timer);
  }, [endsAt, offset]);

  const remainingMs = endsAt === null ? null : Math.max(0, endsAt - now);
  const totalMs = endsAt !== null && draft.examStartedAt ? endsAt - Date.parse(draft.examStartedAt) : null;

  return {
    active: endsAt !== null,
    remainingMs,
    totalMs,
    expired: remainingMs === 0,
  };
};

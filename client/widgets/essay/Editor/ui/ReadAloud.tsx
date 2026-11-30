"use client";

import { FC, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LuHeadphones } from "react-icons/lu";
import { Button, toast } from "@/shared/radix-ui";
import { Spinner } from "@/shared/ui";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { aiKeys, AiFeatureEnum, AiUsageHint, getAiErrorMessage } from "@/entities/ai";
import { essayKeys, getEssayAudio, IEssayAudio, startEssayAudio } from "@/entities/essay";

// The learner's own text with the review's fixes, read aloud: recorded once, then played from private storage
export const ReadAloud: FC<{ essayId: string; reviewId: string; lang?: string }> = ({ essayId, reviewId, lang }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { token, user } = useSession();
  const [asked, setAsked] = useState(false);
  const [starting, setStarting] = useState(false);

  // Asked only after the user wants it, then every three seconds while it is recorded
  const audio = useQuery<IEssayAudio | null>({
    queryKey: essayKeys.audio(reviewId),
    queryFn: () => getEssayAudio(token, essayId, reviewId).catch(() => null),
    enabled: !!token && asked,
    refetchInterval: (query) => (query.state.data?.status === "Generating" ? 3000 : false),
  });

  const start = async () => {
    setStarting(true);
    try {
      const result = await startEssayAudio(token, essayId, reviewId);
      queryClient.setQueryData(essayKeys.audio(reviewId), result);
      setAsked(true);
    } catch (error) {
      const message = getAiErrorMessage(error, t);
      if (message !== null) {
        if (message) toast({ title: `⚠️${message}`, variant: "error" });
      } else {
        logExceptionError(error, { section: "essays/:id/reviews/:reviewId/audio", userID: user?.id });
        toast({ title: `❌${t("essays.audio.error")}`, variant: "error" });
      }
    } finally {
      setStarting(false);
      queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    }
  };

  const data = audio.data;

  if (data?.status === "Ready" && data.url) {
    return (
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          <LuHeadphones aria-hidden /> {t("essays.audio.title")}
        </p>
        <audio controls src={data.url} lang={lang} className="w-full" />
      </div>
    );
  }

  const generating = data?.status === "Generating";

  return (
    <div className="flex flex-col items-start gap-1">
      <Button variant="outline" size="sm" onClick={start} disabled={starting || generating}>
        {starting || generating ? <Spinner /> : <LuHeadphones aria-hidden />}
        {generating ? t("essays.audio.recording") : t("essays.audio.listen")}
      </Button>
      {data?.status === "Failed" && <span className="text-xs text-rose-600">{t("essays.audio.failed")}</span>}
      {!data && <AiUsageHint feature={AiFeatureEnum.EssayReadAloud} />}
    </div>
  );
};

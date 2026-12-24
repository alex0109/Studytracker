import { TodayReview } from "@/widgets/TodayReview";
import { OnboardingPrompt } from "@/widgets/onboarding/prompt";
import { YourGroups } from "@/widgets/study-group/your-groups";
import { SentenceEntry } from "@/features/sentence-drill";
import { TodayEssay } from "./today-essay";
import { TodayMistakes } from "./today-mistakes";
import { TodayStatistics } from "./today-statistics";
import { StreakLine } from "@/entities/statistics";
import { InfoTooltip } from "@/shared/ui";
import { getServerT } from "@/shared/i18n/server";

const Today = async () => {
  const { t } = await getServerT();

  return (
    <div className="flex w-full flex-col items-center gap-8 px-4 pb-16">
      <header className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          {/* What the page holds is a click away; the queue itself says what to do */}
          {/* Next to the heading, not in it: the heading keeps its own name for screen readers */}
          <div className="flex items-center gap-1">
            <h1 className="text-3xl! font-semibold!">{t("today.title")}</h1>
            <InfoTooltip label={t("today.title")} text={t("today.subtitle")} />
          </div>
        </div>
        {/* Writing is daily practice too, so it starts from here as well */}
        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
          <SentenceEntry variant="button" className="w-full sm:w-auto" />
          <TodayEssay className="w-full sm:w-auto" />
        </div>
      </header>
      <OnboardingPrompt />
      {/* Narrower than the column, so centred in it */}
      <div className="flex w-full max-w-2xl justify-center">
        <StreakLine />
      </div>
      <TodayMistakes />
      <TodayReview />
      <TodayStatistics />
      <YourGroups className="max-w-2xl" />
    </div>
  );
};

export default Today;

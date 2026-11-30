import { TodayReview } from "@/widgets/TodayReview";
import { TodayEssay } from "./today-essay";
import { TodayMistakes } from "./today-mistakes";
import { getServerT } from "@/shared/i18n/server";

const Today = async () => {
  const { t } = await getServerT();

  return (
    <div className="flex w-full flex-col items-center gap-8 px-4 pb-16">
      <header className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl! font-semibold!">{t("today.title")}</h1>
          <p className="text-sm text-neutral-500">{t("today.subtitle")}</p>
        </div>
        {/* Writing is daily practice too, so it starts from here as well */}
        <TodayEssay className="w-full shrink-0 sm:w-auto" />
      </header>
      <TodayMistakes />
      <TodayReview />
    </div>
  );
};

export default Today;

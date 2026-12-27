import { Title } from "@/shared/ui/Title";
import { getServerT } from "@/shared/i18n/server";
import { EssayList } from "@/widgets/essay/List";
import { EssayProgress } from "@/widgets/essay/Progress";
import { SentenceEntry } from "@/features/sentence-drill";
import { StreakLine } from "@/entities/statistics";

const Essays = async () => {
  const { t } = await getServerT();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4">
      {/* Narrow, so centred like the heading under it */}
      <StreakLine className="self-center" />
      <div className="flex flex-col gap-1">
        <Title text={t("nav.essays")} />
        <p className="text-sm text-neutral-500">{t("essays.list.subtitle")}</p>
      </div>
      <EssayProgress compact />
      {/* A lighter sibling to essays: single sentences, checked on the spot */}
      <SentenceEntry />
      <EssayList />
    </div>
  );
};

export default Essays;

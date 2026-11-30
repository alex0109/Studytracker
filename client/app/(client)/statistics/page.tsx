import { FC } from "react";
import { BlockColumn } from "@/shared/ui/BlockColumn";
import { Title } from "@/shared/ui/Title";
import { StatisticsDashboard } from "@/entities/statistics";
import { StudyDigest } from "@/widgets/StudyDigest";
import { EssayProgress } from "@/widgets/essay/Progress";
import { getServerT } from "@/shared/i18n/server";

const Statistics: FC = async () => {
  const { t } = await getServerT();

  return (
    <BlockColumn blockStyles="gap-6">
      <Title text={t("nav.statistics")} />
      <StudyDigest />
      <StatisticsDashboard />
      <EssayProgress />
    </BlockColumn>
  );
};

export default Statistics;

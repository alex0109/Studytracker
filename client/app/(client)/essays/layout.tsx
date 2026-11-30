import type { Metadata } from "next";
import { getServerT } from "@/shared/i18n/server";
import { NO_INDEX } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return {
    title: `Studytracker | ${t("meta.titles.essays")}`,
    description: t("meta.description"),
    robots: NO_INDEX,
  };
};

const EssaysLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div className="flex flex-col items-center px-4 pb-16">{children}</div>
);

export default EssaysLayout;

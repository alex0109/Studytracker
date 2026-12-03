import type { Metadata } from "next";
import { getServerT } from "@/shared/i18n/server";
import { NO_INDEX } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return {
    title: `Studytracker | ${t("meta.titles.group")}`,
    description: t("meta.description"),
    robots: NO_INDEX,
  };
};

const GroupLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div className="flex w-full flex-col items-center px-4 pt-4 pb-16">{children}</div>
);

export default GroupLayout;

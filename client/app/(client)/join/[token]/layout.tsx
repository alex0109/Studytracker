import type { Metadata } from "next";
import { getServerT } from "@/shared/i18n/server";
import { NO_INDEX } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return {
    title: `Studytracker | ${t("meta.titles.join")}`,
    description: t("meta.description"),
    robots: NO_INDEX,
  };
};

const JoinLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div className="flex w-full flex-col items-center px-4">{children}</div>
);

export default JoinLayout;

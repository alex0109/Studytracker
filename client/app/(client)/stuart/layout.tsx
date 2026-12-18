import type { Metadata } from "next";
import { getServerT } from "@/shared/i18n/server";
import { NO_INDEX } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return {
    title: `Studytracker | ${t("stuart.name")}`,
    description: t("stuart.chat.intro"),
    robots: NO_INDEX,
  };
};

const StuartLayout = ({ children }: Readonly<{ children: React.ReactNode }>) =>
  children;

export default StuartLayout;

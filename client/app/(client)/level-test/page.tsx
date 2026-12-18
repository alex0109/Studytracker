import type { Metadata } from "next";
import { LevelTest } from "@/widgets/LevelTest";
import { getServerT } from "@/shared/i18n/server";
import { SITE_NAME } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return {
    title: { absolute: `${t("levelTest.metaTitle")} | ${SITE_NAME}` },
    description: t("levelTest.metaDescription"),
    alternates: { canonical: "/level-test" },
  };
};

// Open to guests: the test is a way in, and the result is kept once they sign in
const LevelTestPage = () => (
  <div className="flex w-full flex-col items-center px-4 pt-4 pb-16">
    <LevelTest />
  </div>
);

export default LevelTestPage;

import type { Metadata } from "next";
import { OnboardingFlow } from "@/widgets/onboarding/flow";
import { getServerT } from "@/shared/i18n/server";
import { NO_INDEX } from "@/shared/config";

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getServerT();

  return { title: `Studytracker | ${t("onboarding.metaTitle")}`, robots: NO_INDEX };
};

const Onboarding = () => (
  <div className="flex w-full flex-col items-center px-4 pt-4 pb-16">
    <OnboardingFlow />
  </div>
);

export default Onboarding;

"use client";

import { FC, Suspense } from "react";
import Link from "next/link";
import {
  LuBird,
  LuChartNoAxesColumnIncreasing,
  LuDatabase,
  LuGraduationCap,
  LuKeyRound,
  LuShare2,
  LuSparkles,
  LuTriangleAlert,
  LuUserRound,
} from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useOnboarding } from "@/entities/onboarding";
import { useTranslation } from "@/shared/i18n";
import { LearningForm, ProfileForm } from "@/features/profile";
import { ExportAccountButton } from "@/features/account/export-account";
import { DeleteAccountButton } from "@/features/account/delete-account";
import { SignOutButton } from "@/features/account/sign-out";
import { ShareCardsList } from "@/features/share-card/manage-share-cards";
import { ReminderSettingsCard } from "@/features/reminders";
import { MyLanguageLevels } from "@/features/level-test/my-levels";
import { StuartInitiativeSetting } from "@/features/stuart/initiative";
import { useFeatures } from "@/entities/material-history";
import { useSession } from "@/shared/context";
import { AccountSection } from "./account-section";

export const AccountSettings: FC = () => {
  const { t } = useTranslation();
  const { user } = useSession();
  const features = useFeatures();
  const { onboardingData } = useOnboarding();

  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
      <AccountSection
        title={t("account.session.title")}
        subtitle={t("account.session.subtitle", { email: user?.email })}
        icon={<LuKeyRound />}
        className="md:col-span-2"
      >
        <SignOutButton className="self-start" />
      </AccountSection>

      <AccountSection
        title={t("profile.title")}
        subtitle={t("profile.subtitle")}
        icon={<LuUserRound />}
        className="md:col-span-2"
      >
        <ProfileForm />
      </AccountSection>

      <AccountSection
        id="learning"
        title={t("learning.title")}
        subtitle={t("learning.subtitle")}
        icon={<LuGraduationCap />}
        className="md:col-span-2"
      >
        <LearningForm />
      </AccountSection>

      {/* Levels from the placement test; /account#levels */}
      <AccountSection
        id="levels"
        title={t("levelTest.settings.title")}
        subtitle={t("levelTest.settings.subtitle")}
        icon={<LuChartNoAxesColumnIncreasing />}
        className="md:col-span-2"
      >
        <MyLanguageLevels />
      </AccountSection>

      {/* Email and Telegram reminders; emails and the bot link here as /account#reminders */}
      <ReminderSettingsCard className="scroll-mt-28 border-neutral-200 shadow-none md:col-span-2 dark:border-neutral-700" />

      {/* Whether Stuart may invite the user to study now and then; /account#stuart */}
      <AccountSection
        id="stuart"
        title={t("stuart.settings.title")}
        subtitle={t("stuart.settings.subtitle")}
        icon={<LuBird />}
        className="md:col-span-2"
      >
        <StuartInitiativeSetting />
      </AccountSection>

      {/* The questions again; the materials made the first time stay as they are */}
      {onboardingData?.enabled && (
        <AccountSection
          id="setup"
          title={t("onboarding.settings.title")}
          subtitle={t("onboarding.settings.subtitle")}
          icon={<LuSparkles />}
          className="md:col-span-2"
        >
          <Button asChild variant="outline" className="self-start">
            <Link href="/onboarding">{t("onboarding.settings.start")}</Link>
          </Button>
        </AccountSection>
      )}

      {features.shareCards && (
        <AccountSection
          id="cards"
          title={t("shareCards.settings.title")}
          subtitle={t("shareCards.settings.subtitle")}
          icon={<LuShare2 />}
          className="md:col-span-2"
        >
          <ShareCardsList />
        </AccountSection>
      )}

      <AccountSection
        title={t("account.export.title")}
        subtitle={t("account.export.subtitle")}
        icon={<LuDatabase />}
      >
        <ExportAccountButton />
      </AccountSection>

      <AccountSection
        title={t("account.delete.sectionTitle")}
        subtitle={t("account.delete.sectionText")}
        icon={<LuTriangleAlert />}
        tone="danger"
      >
        {/* Only the button waits for the address (it reopens after a second sign in): a boundary
            around the forms would hydrate them after the profile arrived and break hydration */}
        <Suspense>
          <DeleteAccountButton />
        </Suspense>
      </AccountSection>
    </div>
  );
};

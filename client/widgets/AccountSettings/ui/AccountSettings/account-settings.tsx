"use client";

import { FC, Suspense, useMemo } from "react";
import Link from "next/link";
import {
  LuBell,
  LuBird,
  LuChartNoAxesColumnIncreasing,
  LuCreditCard,
  LuDatabase,
  LuGraduationCap,
  LuLanguages,
  LuShare2,
  LuShieldCheck,
  LuSparkles,
  LuTriangleAlert,
  LuUserRound,
} from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useOnboarding } from "@/entities/onboarding";
import { useTranslation } from "@/shared/i18n";
import { LanguagesForm, LearningForm, ProfileForm } from "@/features/profile";
import { ExportAccountButton } from "@/features/account/export-account";
import { DeleteAccountButton } from "@/features/account/delete-account";
import { ShareCardsList } from "@/features/share-card/manage-share-cards";
import { ReminderSettingsCard } from "@/features/reminders";
import { MyLanguageLevels } from "@/features/level-test/my-levels";
import { StuartInitiativeSetting } from "@/features/stuart/initiative";
import { useFeatures } from "@/entities/material-history";
import { useActiveSection } from "../../lib/use-active-section";
import { useHashLanding } from "../../lib/use-hash-landing";
import { ANCHOR, AccountSection, SettingsGroup } from "./account-section";
import { AccountCard } from "./account-card";
import { PlanSummary } from "./plan-summary";
import { SettingsNav, SettingsNavItem } from "./settings-nav";

// Settings in groups a person looks for: who they are, how they learn, their languages, what reaches them,
// the plan, their data. Deleting the account sits apart at the very end. Old links keep working:
// /account#learning, #levels, #reminders (emails and the bot), #stuart, #cards, #setup
export const AccountSettings: FC = () => {
  const { t } = useTranslation();
  const features = useFeatures();
  const { onboardingData } = useOnboarding();

  const items = useMemo<SettingsNavItem[]>(
    () => [
      { id: "account", label: t("account.settings.sections.account.title"), icon: LuUserRound },
      { id: "learning", label: t("learning.title"), icon: LuGraduationCap },
      { id: "language", label: t("account.settings.sections.language.title"), icon: LuLanguages },
      { id: "notifications", label: t("account.settings.sections.notifications.title"), icon: LuBell },
      { id: "plan", label: t("account.settings.sections.plan.title"), icon: LuCreditCard },
      { id: "privacy", label: t("account.settings.sections.privacy.title"), icon: LuShieldCheck },
    ],
    [t],
  );
  const { active, jumpTo } = useActiveSection(useMemo(() => items.map((item) => item.id), [items]));
  useHashLanding();

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-10">
      <SettingsNav items={items} active={active} onJump={jumpTo} />

      <div className="flex min-w-0 flex-col gap-12">
        <SettingsGroup
          id="account"
          title={t("account.settings.sections.account.title")}
          text={t("account.settings.sections.account.text")}
        >
          <AccountCard />
          <AccountSection
            title={t("profile.title")}
            subtitle={t("account.settings.profileText")}
            icon={<LuUserRound />}
          >
            <ProfileForm />
          </AccountSection>
        </SettingsGroup>

        <SettingsGroup id="learning" title={t("learning.title")} text={t("learning.subtitle")}>
          <LearningForm />
          {/* The questions again; the materials made the first time stay as they are */}
          {onboardingData?.enabled && (
            <AccountSection
              id="setup"
              title={t("onboarding.settings.title")}
              subtitle={t("onboarding.settings.subtitle")}
              icon={<LuSparkles />}
              tone="violet"
            >
              <Button asChild variant="outline" className="self-start">
                <Link href="/onboarding">{t("onboarding.settings.start")}</Link>
              </Button>
            </AccountSection>
          )}
        </SettingsGroup>

        <SettingsGroup
          id="language"
          title={t("account.settings.sections.language.title")}
          text={t("account.settings.sections.language.text")}
        >
          <AccountSection
            title={t("account.settings.languagesTitle")}
            subtitle={t("account.settings.languagesText")}
            icon={<LuLanguages />}
            tone="sky"
          >
            <LanguagesForm />
          </AccountSection>
          {/* Levels from the placement test, right under the languages they belong to */}
          <AccountSection
            id="levels"
            title={t("levelTest.settings.title")}
            subtitle={t("levelTest.settings.subtitle")}
            icon={<LuChartNoAxesColumnIncreasing />}
            tone="emerald"
          >
            <MyLanguageLevels />
          </AccountSection>
        </SettingsGroup>

        <SettingsGroup
          id="notifications"
          title={t("account.settings.sections.notifications.title")}
          text={t("account.settings.sections.notifications.text")}
        >
          {/* Email and Telegram reminders; emails and the bot link here as /account#reminders */}
          <ReminderSettingsCard className={ANCHOR} />
          {/* Whether Stuart may invite the user to study now and then */}
          <AccountSection
            id="stuart"
            title={t("stuart.settings.title")}
            subtitle={t("stuart.settings.subtitle")}
            icon={<LuBird />}
            tone="violet"
          >
            <StuartInitiativeSetting />
          </AccountSection>
        </SettingsGroup>

        <SettingsGroup
          id="plan"
          title={t("account.settings.sections.plan.title")}
          text={t("account.settings.sections.plan.text")}
        >
          <PlanSummary />
        </SettingsGroup>

        <SettingsGroup
          id="privacy"
          title={t("account.settings.sections.privacy.title")}
          text={t("account.settings.sections.privacy.text")}
        >
          {features.shareCards && (
            <AccountSection
              id="cards"
              title={t("shareCards.settings.title")}
              subtitle={t("shareCards.settings.subtitle")}
              icon={<LuShare2 />}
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
        </SettingsGroup>

        {/* Apart from everything else, after a red rule, so it is never pressed on the way to something else */}
        <section aria-labelledby="danger-title" className="-mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-1">
            <h2
              id="danger-title"
              className="text-xs! font-semibold! tracking-wider text-red-600 uppercase dark:text-red-400"
            >
              {t("account.settings.sections.danger")}
            </h2>
            <span aria-hidden className="h-px flex-1 bg-red-200 dark:bg-red-900/60" />
          </div>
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
        </section>
      </div>
    </div>
  );
};

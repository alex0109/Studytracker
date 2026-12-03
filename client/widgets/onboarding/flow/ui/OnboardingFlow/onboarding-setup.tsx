"use client";

import { FC, useState } from "react";
import { LuBookA, LuCircleHelp, LuLibrary, LuPlay, LuSparkles } from "react-icons/lu";
import { Button, Skeleton } from "@/shared/radix-ui";
import { Field, FieldInput, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { EXPLANATION_LANGUAGES } from "@/entities/profile";
import { ESSAY_EXAMS, EssayExam } from "@/entities/note";
import { ILibraryItemSummary } from "@/entities/library";
import {
  IOnboardingAnswers,
  IOnboardingSetupResult,
  OnboardingSubjectEnum,
  useOnboardingRecommendations,
} from "@/entities/onboarding";
import { ChoiceCard, OnboardingFrame, useOnboardingActions } from "@/features/onboarding/questionnaire";

interface OnboardingSetupProps {
  answers: IOnboardingAnswers;
  step: number;
  total: number;
  onBack: () => void;
  onSkip: () => void;
  // The material is there: the first session starts with it
  onReady: (result: IOnboardingSetupResult, item?: ILibraryItemSummary) => void;
  // Nothing to start with (they have materials already, or a limit stopped it): straight to Today
  onFinish: () => void;
  finishIsPending: boolean;
}

const TEMPLATE = "template";

// "Your setup": up to three library materials that fit, or a material of the right kind made from a template
export const OnboardingSetup: FC<OnboardingSetupProps> = ({
  answers,
  step,
  total,
  onBack,
  onSkip,
  onReady,
  onFinish,
  finishIsPending,
}) => {
  const { t } = useTranslation();
  const { recommendationsData, recommendationsIsPending } = useOnboardingRecommendations(true);
  const { setupMaterial, setupIsPending } = useOnboardingActions();
  const [picked, setPicked] = useState<string>();
  const [failed, setFailed] = useState(false);
  // One id for every retry: a lost answer can't make a second material
  const [requestId] = useState(() => crypto.randomUUID());

  const languageName = EXPLANATION_LANGUAGES.find((x) => x.code === answers.targetLanguage)?.name;
  const defaultTitle =
    answers.subject === OnboardingSubjectEnum.Language && languageName
      ? languageName
      : t(`onboarding.templateTitle.${answers.subject ?? OnboardingSubjectEnum.Other}`);
  const [title, setTitle] = useState(defaultTitle);

  const items = recommendationsData?.items ?? [];
  const choice = picked ?? items[0]?.id ?? TEMPLATE;
  const chosenItem = items.find((item) => item.id === choice);

  const start = async () => {
    setFailed(false);
    try {
      const result = await setupMaterial(
        chosenItem
          ? { libraryItemId: chosenItem.id, requestId }
          : { materialType: recommendationsData?.templateType, title: title.trim() || defaultTitle, requestId },
      );
      onReady(result, chosenItem);
    } catch {
      // The hook told why; finishing without a material is still possible
      setFailed(true);
    }
  };

  const describe = (item: ILibraryItemSummary) =>
    [
      item.level,
      item.examFormat ? ESSAY_EXAMS[item.examFormat as EssayExam]?.short ?? item.examFormat : null,
      item.wordsCount > 0 ? t("library.counts.words", { count: item.wordsCount }) : null,
      item.questionsCount > 0 ? t("library.counts.questions", { count: item.questionsCount }) : null,
    ]
      .filter(Boolean)
      .join(" · ");

  if (recommendationsData?.hasMaterial) {
    return (
      <OnboardingFrame
        step={step}
        total={total}
        title={t("onboarding.setup.haveMaterialsTitle")}
        subtitle={t("onboarding.setup.haveMaterialsText")}
        onBack={onBack}
        onSkip={onSkip}
        footer={
          <Button size="lg" className="bg-emerald-600 text-white hover:bg-emerald-700" disabled={finishIsPending} onClick={onFinish}>
            {finishIsPending && <Spinner />} {t("onboarding.toToday")}
          </Button>
        }
      >
        <span />
      </OnboardingFrame>
    );
  }

  return (
    <OnboardingFrame
      step={step}
      total={total}
      title={t("onboarding.setup.title")}
      subtitle={items.length > 0 ? t("onboarding.setup.subtitle") : t("onboarding.setup.subtitleTemplate")}
      onBack={onBack}
      onSkip={onSkip}
      skipDisabled={setupIsPending}
      footer={
        <>
          {failed && (
            <Button size="lg" variant="outline" disabled={finishIsPending} onClick={onFinish}>
              {t("onboarding.setup.finishWithout")}
            </Button>
          )}
          <Button
            size="lg"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            disabled={setupIsPending || recommendationsIsPending}
            onClick={start}
          >
            {setupIsPending ? <Spinner /> : <LuPlay aria-hidden />} {t("onboarding.setup.start")}
          </Button>
        </>
      }
    >
      {recommendationsIsPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : (
        <div role="radiogroup" aria-label={t("onboarding.setup.title")} className="flex flex-col gap-3">
          {items.map((item) => (
            <ChoiceCard
              key={item.id}
              icon={item.wordsCount > 0 ? LuBookA : item.questionsCount > 0 ? LuCircleHelp : LuLibrary}
              label={item.title}
              description={describe(item)}
              selected={choice === item.id}
              onSelect={() => setPicked(item.id)}
            />
          ))}
          <ChoiceCard
            icon={LuSparkles}
            label={t("onboarding.setup.ownMaterial")}
            description={
              recommendationsData ? t(`materials.typeInfo.${recommendationsData.templateType}`) : undefined
            }
            selected={choice === TEMPLATE}
            onSelect={() => setPicked(TEMPLATE)}
          />
          {choice === TEMPLATE && (
            <Field label={t("materials.titleLabel")}>
              <FieldInput value={title} maxLength={70} onChange={(e) => setTitle(e.target.value)} />
            </Field>
          )}
        </div>
      )}
    </OnboardingFrame>
  );
};

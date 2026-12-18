"use client";

import { FC, useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Field, FieldInput, FieldSelect, Spinner } from "@/shared/ui";
import { useTranslation } from "@/shared/i18n";
import { EXPLANATION_LANGUAGES, OTHER_LANGUAGE } from "@/entities/profile";
import { ESSAY_EXAMS, EssayExam } from "@/entities/note";
import { IOnboardingAnswers, OnboardingGoalEnum, OnboardingSubjectEnum } from "@/entities/onboarding";
import { EXAMS_BY_LANGUAGE, GOALS, LEVELS, POPULAR_LANGUAGES, questionSteps, SUBJECTS } from "../../lib/choices";
import { useOnboardingActions } from "../../model/useOnboardingActions";
import { ChoiceCard } from "../ChoiceCard/choice-card";
import { OnboardingFrame } from "../OnboardingFrame/onboarding-frame";
import { LevelTestHint } from "../LevelTestHint/level-test-hint";

interface OnboardingQuestionsProps {
  initial: IOnboardingAnswers;
  // All answered: what to start with comes next
  onDone: (answers: IOnboardingAnswers) => void;
  onSkip: () => void;
}

// The step "set it up" is one more after the questions
export const onboardingTotal = (answers: IOnboardingAnswers) =>
  questionSteps(answers.subject === OnboardingSubjectEnum.Language).length + 1;

const languageName = (code: string, other: string) =>
  code === OTHER_LANGUAGE ? other : EXPLANATION_LANGUAGES.find((x) => x.code === code)?.name ?? code;

// The learner's own today, as the date field wants it
const localToday = () => new Date().toLocaleDateString("sv-SE");

// What you study, why, and for a language how well: every answer is saved, so it goes on where it stopped
export const OnboardingQuestions: FC<OnboardingQuestionsProps> = ({ initial, onDone, onSkip }) => {
  const { t, i18n } = useTranslation();
  const { saveAnswers, saveIsPending } = useOnboardingActions();
  const [answers, setAnswers] = useState<IOnboardingAnswers>(() => ({
    ...initial,
    // The interface language is the likeliest native one
    nativeLanguage:
      initial.nativeLanguage ?? (EXPLANATION_LANGUAGES.some((x) => x.code === i18n.language) ? i18n.language : null),
  }));
  const isLanguage = answers.subject === OnboardingSubjectEnum.Language;
  const steps = questionSteps(isLanguage);
  const [index, setIndex] = useState(() => Math.min(initial.step ?? 0, steps.length - 1));
  const step = steps[Math.min(index, steps.length - 1)];

  const set = (change: Partial<IOnboardingAnswers>) => setAnswers((prev) => ({ ...prev, ...change }));

  const canGoOn =
    step === "subject"
      ? !!answers.subject && (!isLanguage || !!answers.targetLanguage)
      : step === "goal"
        ? !!answers.goal && (!answers.examDate || answers.examDate >= localToday())
        : true;

  const next = async () => {
    const nextIndex = index + 1;
    try {
      await saveAnswers({ ...answers, step: nextIndex });
    } catch {
      return;
    }
    if (nextIndex >= steps.length) onDone({ ...answers, step: nextIndex });
    else setIndex(nextIndex);
  };

  const exams = (answers.targetLanguage && EXAMS_BY_LANGUAGE[answers.targetLanguage]) || [];
  const otherLanguages = [
    ...EXPLANATION_LANGUAGES.map((x) => x.code).filter((code) => !POPULAR_LANGUAGES.includes(code)),
    OTHER_LANGUAGE,
  ];

  return (
    <OnboardingFrame
      step={index}
      total={steps.length + 1}
      title={t(`onboarding.${step}.title`)}
      subtitle={t(`onboarding.${step}.subtitle`)}
      onBack={index > 0 ? () => setIndex(index - 1) : undefined}
      onSkip={onSkip}
      footer={
        <Button size="lg" className="bg-emerald-600 text-white hover:bg-emerald-700" disabled={!canGoOn || saveIsPending} onClick={next}>
          {saveIsPending ? <Spinner /> : null} {t("onboarding.next")} <LuArrowRight aria-hidden />
        </Button>
      }
    >
      {step === "subject" && (
        <div className="flex flex-col gap-5">
          <div role="radiogroup" aria-label={t("onboarding.subject.title")} className="grid gap-3 sm:grid-cols-2">
            {SUBJECTS.map(({ value, icon }) => (
              <ChoiceCard
                key={value}
                icon={icon}
                label={t(`onboarding.subjects.${value}`)}
                description={t(`onboarding.subjects.${value}Hint`)}
                selected={answers.subject === value}
                onSelect={() => set({ subject: value, ...(value === OnboardingSubjectEnum.Language ? {} : { level: null }) })}
              />
            ))}
          </div>

          {isLanguage && (
            <div className="flex flex-col gap-4 rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900/60">
              <div role="radiogroup" aria-label={t("onboarding.targetLanguage")} className="flex flex-col gap-2">
                <span className="text-sm font-medium">{t("onboarding.targetLanguage")}</span>
                <div className="grid gap-2 sm:grid-cols-3">
                  {POPULAR_LANGUAGES.map((code) => (
                    <ChoiceCard
                      key={code}
                      label={languageName(code, t("profile.languageOther"))}
                      lang={code}
                      selected={answers.targetLanguage === code}
                      onSelect={() => set({ targetLanguage: code, examFormat: null })}
                    />
                  ))}
                </div>
                <FieldSelect
                  aria-label={t("onboarding.otherLanguage")}
                  value={answers.targetLanguage && !POPULAR_LANGUAGES.includes(answers.targetLanguage) ? answers.targetLanguage : ""}
                  onValueChange={(code) => set({ targetLanguage: code || null, examFormat: null })}
                  options={[
                    { value: "", label: t("onboarding.otherLanguage") },
                    ...otherLanguages.map((code) => ({
                      value: code,
                      label: languageName(code, t("profile.languageOther")),
                      lang: code === OTHER_LANGUAGE ? undefined : code,
                    })),
                  ]}
                />
              </div>
              <Field label={t("onboarding.nativeLanguage")}>
                <FieldSelect
                  value={answers.nativeLanguage ?? ""}
                  onValueChange={(code) => set({ nativeLanguage: code || null })}
                  options={[
                    { value: "", label: t("profile.languageNotSet") },
                    ...[...EXPLANATION_LANGUAGES.map((x) => x.code), OTHER_LANGUAGE].map((code) => ({
                      value: code,
                      label: languageName(code, t("profile.languageOther")),
                      lang: code === OTHER_LANGUAGE ? undefined : code,
                    })),
                  ]}
                />
              </Field>
            </div>
          )}
        </div>
      )}

      {step === "goal" && (
        <div className="flex flex-col gap-5">
          <div role="radiogroup" aria-label={t("onboarding.goal.title")} className="grid gap-3 sm:grid-cols-2">
            {GOALS.map(({ value, icon }) => (
              <ChoiceCard
                key={value}
                icon={icon}
                label={t(`onboarding.goals.${value}`)}
                selected={answers.goal === value}
                onSelect={() =>
                  set({ goal: value, ...(value === OnboardingGoalEnum.Exam ? {} : { examFormat: null, examDate: null }) })
                }
              />
            ))}
          </div>

          {answers.goal === OnboardingGoalEnum.Exam && (
            <div className="grid gap-4 rounded-2xl bg-neutral-50 p-4 sm:grid-cols-2 dark:bg-neutral-900/60">
              {isLanguage && exams.length > 0 && (
                <Field label={t("onboarding.whichExam")}>
                  <FieldSelect
                    value={answers.examFormat ?? ""}
                    onValueChange={(exam) => set({ examFormat: exam || null })}
                    options={[
                      { value: "", label: t("onboarding.examNotSure") },
                      ...exams.map((exam) => ({ value: exam, label: ESSAY_EXAMS[exam as EssayExam].name })),
                    ]}
                  />
                </Field>
              )}
              <Field
                label={t("onboarding.examDate")}
                hint={t("onboarding.examDateHint")}
                error={answers.examDate && answers.examDate < localToday() ? t("onboarding.examDatePast") : undefined}
              >
                <FieldInput
                  type="date"
                  min={localToday()}
                  value={answers.examDate ?? ""}
                  onChange={(e) => set({ examDate: e.target.value || null })}
                />
              </Field>
            </div>
          )}
        </div>
      )}

      {step === "level" && (
        <div className="flex flex-col gap-4">
          <div role="radiogroup" aria-label={t("onboarding.level.title")} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {LEVELS.map((level) => (
              <ChoiceCard
                key={level}
                label={level}
                description={t(`onboarding.levels.${level}`)}
                selected={answers.level === level}
                onSelect={() => set({ level })}
              />
            ))}
            <ChoiceCard
              label={t("onboarding.levels.unknown")}
              selected={!answers.level}
              onSelect={() => set({ level: null })}
            />
          </div>
          <LevelTestHint language={answers.targetLanguage} selected={answers.level} onPick={(level) => set({ level })} />
        </div>
      )}
    </OnboardingFrame>
  );
};

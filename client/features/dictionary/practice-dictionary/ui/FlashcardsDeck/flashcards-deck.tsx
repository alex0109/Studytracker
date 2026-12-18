"use client";

import { useTranslation } from "@/shared/i18n";

import { FC, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LuUndo2 } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { cn } from "@/shared/lib";
import { useLatest, useMarkStudyFocus } from "@/shared/hooks";
import { AnswerLanguageEnum, FlashcardExerciseEnum, IFlashcardSessionResponse } from "@/entities/flashcard";
import { IDictionaryEntryResponse } from "@/entities/dictionary";
import {
  FlashcardAnswerEnum,
  IDeckAnswer,
  ISwipeableCardHandle,
} from "../../model";
import { ANSWER_RATINGS } from "../../consts";
import { useFlashcardReviewSync } from "../../hooks/useFlashcardReviewSync";
import { SwipeableCard } from "../SwipeableCard/swipeable-card";
import { FlashcardsSummary } from "../FlashcardsSummary/flashcards-summary";
import { WordQuiz } from "../WordQuiz/word-quiz";
import { LetterChallenge } from "../LetterChallenge/letter-challenge";
import { TypingCard } from "../TypingCard/typing-card";
import { AiExerciseCard } from "../AiExerciseCard/ai-exercise-card";
import { canMakeLetterPuzzle } from "../../lib/letter-puzzle";
import { FlashcardsProgress } from "./flashcards-progress";
import { AnswerButtons } from "./answer-buttons";
import { DirectionSwitch } from "./direction-switch";
import { CardDirectionScope, isReversed, useCardDirection } from "../../lib/card-direction";
import { Spinner } from "@/shared/ui";

interface FlashcardsDeckProps {
  session: IFlashcardSessionResponse;
  // The words' language, for the letters of "type the word"
  language?: string | null;
  isRepeatPending: boolean;
  onRepeat: (entryIds: string[]) => void;
  onRestart: () => void;
  continueLabel?: string;
  // Off where answers count for the schedule: taking back a wrong answer until it is right
  // would make every word look known
  canUndo?: boolean;
  // After the quiz of a word answered "don't know" or "not sure", its letters are put in order
  letterChallenge?: boolean;
  // Where the "show first" choice is kept and what it is before one is made
  directionScope?: CardDirectionScope;
  // Set where the deck is one step of a longer flow: no summary to click through, the flow goes on
  // by itself once every answer is saved
  onFinished?: (counts: Record<FlashcardAnswerEnum, number>) => void;
  // Told when the last card is answered and saved; the summary still shows
  onComplete?: () => void;
}

const KEY_ANSWERS: Record<string, FlashcardAnswerEnum> = {
  ArrowLeft: FlashcardAnswerEnum.DontKnow,
  ArrowRight: FlashcardAnswerEnum.Know,
  ArrowDown: FlashcardAnswerEnum.Unsure,
};

export const FlashcardsDeck: FC<FlashcardsDeckProps> = ({
  session,
  language,
  isRepeatPending,
  onRepeat,
  onRestart,
  continueLabel,
  canUndo = true,
  letterChallenge = false,
  directionScope,
  onFinished,
  onComplete,
}) => {
  const { t } = useTranslation();
  useMarkStudyFocus();
  const queue = session.cards;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, IDeckAnswer>>({});
  const [isFlipped, setIsFlipped] = useState(false);
  // A word answered "don't know" or "not sure" is checked with a small quiz before the next one
  const [quizEntry, setQuizEntry] = useState<IDictionaryEntryResponse | null>(null);
  // Then, where it's on, the same word is put together from its letters
  const [spellEntry, setSpellEntry] = useState<IDictionaryEntryResponse | null>(null);
  // The side the forgotten card showed first: the quiz and the letters ask for the other one
  const [practiceReversed, setPracticeReversed] = useState(false);

  const { direction, setDirection } = useCardDirection(directionScope);
  const cardRef = useRef<ISwipeableCardHandle>(null);
  // Set when each card shows up, see the effect on index below
  const shownAt = useRef(0);

  const { saveReview, checkTyping, checkAi, takeBack, removeReview, finish } = useFlashcardReviewSync(session);
  // AI units ran out mid-session: the words left for AI are typed instead
  const [aiOff, setAiOff] = useState(false);

  const current = queue[index];
  const exerciseOf = (entryId: string) => {
    const planned = session.exercises?.[entryId] ?? FlashcardExerciseEnum.Card;
    const isAi = planned === FlashcardExerciseEnum.Sentence || planned === FlashcardExerciseEnum.Definition;
    return isAi && aiOff ? FlashcardExerciseEnum.Typing : planned;
  };
  const exercise = current ? exerciseOf(current.id) : FlashcardExerciseEnum.Card;
  // This card is typed, not swiped
  const typing = exercise === FlashcardExerciseEnum.Typing;
  // Written and checked by AI
  const aiExercise = exercise === FlashcardExerciseEnum.Sentence || exercise === FlashcardExerciseEnum.Definition;
  // Cards with an input of their own: no swiping, no flip keys
  const ownInput = typing || aiExercise;
  // A typed card is answered before it is left: undo waits until the next one shows
  const currentAnswered = !!current && !!answers[current.id];
  const isFinished = index >= queue.length;
  const remaining = queue.length - index;

  const counts = Object.values(answers).reduce(
    (acc, { answer }) => ({ ...acc, [answer]: acc[answer] + 1 }),
    {
      [FlashcardAnswerEnum.Know]: 0,
      [FlashcardAnswerEnum.DontKnow]: 0,
      [FlashcardAnswerEnum.Unsure]: 0,
    },
  );

  const handleAnswer = (answer: FlashcardAnswerEnum) => {
    if (!current) return;

    const reviewId = crypto.randomUUID();
    saveReview({
      id: reviewId,
      entryId: current.id,
      rating: ANSWER_RATINGS[answer],
      durationMs: Date.now() - shownAt.current,
    });

    setAnswers((prev) => ({ ...prev, [current.id]: { answer, reviewId } }));
    setIsFlipped(false);

    if (answer === FlashcardAnswerEnum.Know) setIndex((prev) => prev + 1);
    else {
      setPracticeReversed(isReversed(direction, current.id));
      setQuizEntry(current);
    }
  };

  const handleQuizDone = () => {
    const entry = quizEntry;
    setQuizEntry(null);
    if (letterChallenge && entry && canMakeLetterPuzzle(practiceReversed ? entry.term : entry.translation)) {
      setSpellEntry(entry);
      return;
    }
    setIndex((prev) => prev + 1);
  };

  const handleTyped = (answer: FlashcardAnswerEnum, reviewId: string) => {
    if (!current) return;
    setAnswers((prev) => ({ ...prev, [current.id]: { answer, reviewId } }));
  };

  const handleSpellDone = () => {
    setSpellEntry(null);
    setIndex((prev) => prev + 1);
  };

  const handleUndo = () => {
    if (index === 0) return;

    const previousEntry = queue[index - 1];
    const previousAnswer = answers[previousEntry.id];

    if (previousAnswer) removeReview(previousEntry.id, previousAnswer.reviewId);

    setAnswers((prev) => {
      const next = { ...prev };
      delete next[previousEntry.id];
      return next;
    });
    setIndex((prev) => prev - 1);
    setIsFlipped(false);
  };

  useEffect(() => {
    shownAt.current = Date.now();
  }, [index]);

  // finish is a new function on every render, but the session ends only once
  const finishRef = useLatest(finish);
  const onFinishedRef = useLatest(onFinished);
  const onCompleteRef = useLatest(onComplete);
  const countsRef = useLatest(counts);

  useEffect(() => {
    if (!isFinished) return;
    void finishRef.current().then(() => {
      onCompleteRef.current?.();
      onFinishedRef.current?.(countsRef.current);
    });
  }, [isFinished, finishRef, onFinishedRef, onCompleteRef, countsRef]);

  useEffect(() => {
    // The quiz, the letters and typing have keys of their own
    if (!current || quizEntry || spellEntry || ownInput) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']"))
        return;

      const answer = KEY_ANSWERS[e.key];
      if (answer) {
        e.preventDefault();
        cardRef.current?.swipe(answer);
        return;
      }

      if (e.key === " " || e.key === "Enter") {
        // Let focused buttons handle their own activation
        if (target?.closest("button")) return;

        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, quizEntry, spellEntry, ownInput]);

  if (isFinished && onFinished) {
    return (
      <div className="flex min-h-60 items-center justify-center text-2xl text-neutral-400">
        <Spinner />
      </div>
    );
  }

  if (isFinished) {
    return (
      <FlashcardsSummary
        queue={queue}
        answers={Object.fromEntries(
          Object.entries(answers).map(([entryId, { answer }]) => [
            entryId,
            answer,
          ]),
        )}
        isRepeatPending={isRepeatPending}
        onRepeat={(entries) => onRepeat(entries.map((entry) => entry.id))}
        onRestart={onRestart}
        continueLabel={continueLabel}
      />
    );
  }

  return (
    <div className="flex flex-col w-full items-center gap-5 py-5 overflow-hidden">
      <FlashcardsProgress
        current={index + 1}
        total={queue.length}
        counts={counts}
      />

      {/* Said once, never in the way: the session simply goes on without AI */}
      {aiOff && (
        <p role="status" className="w-full max-w-[460px] rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
          {t("flashcards.ai.outOfUnits")}{" "}
          <Link href="/limits" className="font-medium underline underline-offset-2">
            {t("flashcards.ai.plusLink")}
          </Link>
        </p>
      )}

      {/* A typed word always shows its translation; the switch is for cards */}
      {Object.values(session.exercises ?? {}).some((x) => x === FlashcardExerciseEnum.Card) && (
        <DirectionSwitch value={direction} onChange={setDirection} />
      )}

      {/* A swiped card needs a fixed stage; a quiz or a long word to spell grows it instead of scrolling */}
      <div
        className={cn(
          "relative w-full max-w-[460px]",
          quizEntry || spellEntry || ownInput ? "min-h-[340px] md:min-h-[380px]" : "h-[340px] md:h-[380px]",
        )}
      >
        {remaining > 2 && (
          <div className="absolute inset-0 translate-y-6 scale-90 rounded-2xl border-3 border-white dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 shadow-sm opacity-50" />
        )}
        {remaining > 1 && (
          <div className="absolute inset-0 translate-y-3 scale-95 rounded-2xl border-3 border-white dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 shadow-sm opacity-80" />
        )}
        {quizEntry ? (
          <WordQuiz key={quizEntry.id} entry={quizEntry} reversed={practiceReversed} onDone={handleQuizDone} />
        ) : spellEntry ? (
          <LetterChallenge key={spellEntry.id} entry={spellEntry} reversed={practiceReversed} onDone={handleSpellDone} />
        ) : aiExercise ? (
          <AiExerciseCard
            key={current.id}
            entry={current}
            exercise={exercise}
            language={language}
            definitionLanguage={session.definitionLanguage ?? AnswerLanguageEnum.Native}
            onCheck={checkAi}
            onAnswered={handleTyped}
            onOutOfUnits={() => setAiOff(true)}
            onNext={() => setIndex((prev) => prev + 1)}
          />
        ) : typing ? (
          <TypingCard
            key={current.id}
            entry={current}
            language={language}
            onCheck={(reviewId, answer, durationMs) =>
              checkTyping({ reviewId, entryId: current.id, answer, durationMs })
            }
            onTakeBack={(reviewId) => takeBack(current.id, reviewId)}
            onAnswered={handleTyped}
            onNext={() => setIndex((prev) => prev + 1)}
          />
        ) : (
          <SwipeableCard
            key={current.id}
            ref={cardRef}
            entry={current}
            reversed={isReversed(direction, current.id)}
            isFlipped={isFlipped}
            onFlip={() => setIsFlipped((prev) => !prev)}
            onAnswer={handleAnswer}
          />
        )}
      </div>

      {/* Only the right choice in the quiz lets the next word come */}
      {!quizEntry && !spellEntry && !ownInput && <AnswerButtons onAnswer={(answer) => cardRef.current?.swipe(answer)} />}

      <div className="flex w-full max-w-[460px] justify-between items-center gap-3">
        <p className="text-xs text-neutral-400">
          {quizEntry
            ? t("flashcards.quiz.keysHint")
            : spellEntry
              ? t("flashcards.spell.keysHint")
              : aiExercise
                ? t("flashcards.ai.keysHint")
                : typing
                ? t("flashcards.typing.keysHint")
                : t("flashcards.keysHint")}
        </p>
        {canUndo && (
          <Button
            variant="ghost"
            size="sm"
            disabled={index === 0 || !!quizEntry || !!spellEntry || currentAnswered}
            onClick={(e) => {
              e.currentTarget.blur();
              handleUndo();
            }}
          >
            <LuUndo2 /> {t("flashcards.undo")}
          </Button>
        )}
      </div>
    </div>
  );
};

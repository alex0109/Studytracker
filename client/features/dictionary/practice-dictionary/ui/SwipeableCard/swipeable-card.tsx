"use client";

import { useTranslation } from "@/shared/i18n";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  animate,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  DictionaryFlipCard,
  IDictionaryEntryResponse,
} from "@/entities/dictionary";
import { FlashcardAnswerEnum, ISwipeableCardHandle } from "../../model";
import { SWIPE_EXIT_DISTANCE, SWIPE_THRESHOLD } from "../../consts";
import { getSwipeAnswer } from "../../lib";

interface SwipeableCardProps {
  entry: IDictionaryEntryResponse;
  // The translation on the front
  reversed?: boolean;
  isFlipped: boolean;
  onFlip: () => void;
  onAnswer: (answer: FlashcardAnswerEnum) => void;
}

const EXIT_TARGETS: Record<FlashcardAnswerEnum, { x: number; y: number }> = {
  [FlashcardAnswerEnum.Know]: { x: SWIPE_EXIT_DISTANCE, y: 0 },
  [FlashcardAnswerEnum.DontKnow]: { x: -SWIPE_EXIT_DISTANCE, y: 0 },
  [FlashcardAnswerEnum.Unsure]: { x: 0, y: SWIPE_EXIT_DISTANCE },
};

const stampStyles =
  "pointer-events-none absolute rounded-xl border-3 bg-white/80 dark:bg-neutral-900/80 px-3 py-1 text-lg font-bold uppercase";

export const SwipeableCard = forwardRef<
  ISwipeableCardHandle,
  SwipeableCardProps
>(({ entry, reversed, isFlipped, onFlip, onAnswer }, ref) => {
    const { t } = useTranslation();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-300, 0, 300], [-18, 0, 18]);
  const opacity = useTransform<number, number>([x, y], ([latestX, latestY]) =>
    Math.max(
      0,
      1 - Math.max(Math.abs(latestX), latestY) / SWIPE_EXIT_DISTANCE,
    ),
  );
  const knowOpacity = useTransform(x, [20, SWIPE_THRESHOLD], [0, 1]);
  const dontKnowOpacity = useTransform(x, [-SWIPE_THRESHOLD, -20], [1, 0]);
  const unsureOpacity = useTransform(y, [20, SWIPE_THRESHOLD], [0, 1]);

  const isLeaving = useRef(false);
  const isDragged = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // A finger on the card moves the card, never the page. touch-action alone doesn't hold: the card's
  // faces are scroll areas of their own, which stop it, and iOS Safari ignores it there. A touchmove
  // listener that isn't passive is what keeps the page still; React's own touch handlers are passive
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const keepPageStill = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault();
    };

    card.addEventListener("touchmove", keepPageStill, { passive: false });
    return () => card.removeEventListener("touchmove", keepPageStill);
  }, []);

  const swipe = async (answer: FlashcardAnswerEnum) => {
    if (isLeaving.current) return;
    isLeaving.current = true;

    const target = EXIT_TARGETS[answer];
    await Promise.all([
      animate(x, target.x, { duration: 0.3, ease: "easeIn" }),
      animate(y, target.y, { duration: 0.3, ease: "easeIn" }),
    ]);

    onAnswer(answer);
  };

  useImperativeHandle(ref, () => ({ swipe }));

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const answer = getSwipeAnswer(info.offset, info.velocity);

    if (answer) {
      swipe(answer);
      return;
    }

    animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
    animate(y, 0, { type: "spring", stiffness: 400, damping: 30 });
  };

  return (
    <motion.div
      ref={cardRef}
      // Every element inside too: a scroll area within the card would otherwise take the gesture
      className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none select-none overscroll-contain [&_*]:touch-none"
      style={{ x, y, rotate, opacity }}
      drag
      dragMomentum={false}
      onPointerDown={() => (isDragged.current = false)}
      onDragStart={() => (isDragged.current = true)}
      onDragEnd={handleDragEnd}
      onClick={() => {
        if (!isDragged.current && !isLeaving.current) onFlip();
      }}
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <DictionaryFlipCard entry={entry} isFlipped={isFlipped} reversed={reversed} />

      <motion.div
        style={{ opacity: knowOpacity }}
        className={`${stampStyles} top-6 left-6 -rotate-12 border-emerald-600 text-emerald-600`}
      >
        {t("flashcards.answers.know")}
      </motion.div>
      <motion.div
        style={{ opacity: dontKnowOpacity }}
        className={`${stampStyles} top-6 right-6 rotate-12 border-red-500 text-red-500`}
      >
        {t("flashcards.answers.dontKnow")}
      </motion.div>
      <motion.div
        style={{ opacity: unsureOpacity }}
        className={`${stampStyles} bottom-12 left-1/2 -translate-x-1/2 border-amber-500 text-amber-500`}
      >
        {t("flashcards.answers.unsure")}
      </motion.div>
    </motion.div>
  );
});

SwipeableCard.displayName = "SwipeableCard";

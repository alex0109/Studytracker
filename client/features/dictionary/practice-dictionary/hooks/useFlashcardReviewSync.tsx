"use client";

import { useRef } from "react";
import {
  IFlashcardReviewCreate,
  IFlashcardReviewResponse,
  IFlashcardSessionResponse,
  IFlashcardTyping,
  IFlashcardTypingResult,
  IWordCheck,
  IWordCheckResult,
} from "@/entities/flashcard";
import { useFlashcardTyping } from "./useFlashcardTyping";
import { useWordCheck } from "./useWordCheck";
import { useFlashcardReviewSubmit } from "./useFlashcardReviewSubmit";
import { useFlashcardReviewUndo } from "./useFlashcardReviewUndo";
import { useFlashcardSessionFinish } from "./useFlashcardSessionFinish";

// Sends answers in the background while the deck keeps going.
// Requests for one card run one after another, so an undo never overtakes its review
// and a repeated answer never overtakes the undo.
export const useFlashcardReviewSync = (session: IFlashcardSessionResponse) => {
  const { submitReview } = useFlashcardReviewSubmit(session.id);
  const { undoReview } = useFlashcardReviewUndo(session.id);
  const { finishSession } = useFlashcardSessionFinish(session.dictionaryId);
  const { typeAnswer, takeBackAnswer } = useFlashcardTyping(session.id);
  const { checkWord } = useWordCheck(session.id);

  const entryOperations = useRef(new Map<string, Promise<void>>());
  const savedReviews = useRef(new Map<string, Promise<boolean>>());

  const runForEntry = (entryId: string, task: () => Promise<unknown>) => {
    const previous = entryOperations.current.get(entryId) ?? Promise.resolve();
    const next = previous.then(task).then(
      () => undefined,
      () => undefined,
    );

    entryOperations.current.set(entryId, next);
  };

  const saveReview = (body: IFlashcardReviewCreate) => {
    const saved = new Promise<boolean>((resolve) => {
      runForEntry(body.entryId, () =>
        submitReview(body).then(
          () => resolve(true),
          () => resolve(false),
        ),
      );
    });

    savedReviews.current.set(body.id, saved);
  };

  // A typed word waits for the server's verdict; it joins the card's queue like any answer, so an undo finds it
  const runTracked = <T,>(entryId: string, reviewId: (result: T) => string, task: () => Promise<T>) =>
    new Promise<T>((resolve, reject) => {
      runForEntry(entryId, () =>
        task().then(
          (result) => {
            savedReviews.current.set(reviewId(result), Promise.resolve(true));
            resolve(result);
          },
          (error) => reject(error),
        ),
      );
    });

  const checkTyping = (body: IFlashcardTyping): Promise<IFlashcardTypingResult> =>
    runTracked(body.entryId, (result) => result.review.id, () => typeAnswer(body));

  // An AI-checked sentence or definition; its review id is the attempt's
  const checkAi = (body: IWordCheck): Promise<IWordCheckResult> =>
    runTracked(body.entryId, (result) => result.review?.id ?? result.id, () => checkWord(body));

  // "My answer is right too": the wrong review is replaced by a corrected one under a new id
  const takeBack = (entryId: string, reviewId: string): Promise<IFlashcardReviewResponse> =>
    runTracked(entryId, (review) => review.id, async () => {
      const review = await takeBackAnswer(reviewId);
      savedReviews.current.delete(reviewId);
      return review;
    });

  const removeReview = (entryId: string, reviewId: string) => {
    runForEntry(entryId, async () => {
      const isSaved = await savedReviews.current.get(reviewId);
      savedReviews.current.delete(reviewId);

      if (isSaved) await undoReview(reviewId);
    });
  };

  const finish = async () => {
    await Promise.all(entryOperations.current.values());
    finishSession(session.id);
  };

  return { saveReview, checkTyping, checkAi, takeBack, removeReview, finish };
};

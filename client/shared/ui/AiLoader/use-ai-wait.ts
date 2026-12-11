"use client";

import { useCallback, useRef, useState } from "react";

// The loader's run in a modal: on from the click, its closing animation once the answer is in, then `onFinished`
// (e.g. close the modal). A failed request takes the form back at once: its hook already told why
export const useAiWait = () => {
  const [stage, setStage] = useState<"idle" | "loading" | "ending">("idle");
  const finish = useRef<(() => void) | undefined>(undefined);

  const run = async <T>(request: () => Promise<T>, onFinished?: (result: T) => void) => {
    setStage("loading");
    try {
      const result = await request();
      finish.current = () => onFinished?.(result);
      setStage("ending");
    } catch {
      setStage("idle");
    }
  };

  const onDone = useCallback(() => {
    setStage("idle");
    finish.current?.();
    finish.current = undefined;
  }, []);

  return { waiting: stage !== "idle", loading: stage === "loading", run, onDone };
};

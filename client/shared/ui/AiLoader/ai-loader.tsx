// SHARED-UI
"use client";

import dynamic from "next/dynamic";
import { FC, ReactNode, useEffect } from "react";
import { cn } from "@/shared/lib";
import { useTheme } from "@/shared/theme";
import { Spinner } from "../IsPendingLoader";
import type { AiLoaderCanvasProps } from "./ai-loader-canvas";

// Without the engine (its chunk failed to load) a plain spinner, and the result is let through at once
const Fallback: FC<AiLoaderCanvasProps> = ({ loading, onDone }) => {
  useEffect(() => {
    if (!loading) onDone?.();
  }, [loading, onDone]);

  return (
    <div className="flex size-full items-center justify-center text-2xl text-violet-500">
      <Spinner />
    </div>
  );
};

// The engine and the logo outline weigh ~24 KB gzip: loaded only once someone waits for the AI
const Canvas = dynamic<AiLoaderCanvasProps>(
  () => import("./ai-loader-canvas").catch(() => ({ default: Fallback })),
  { ssr: false },
);

interface AiLoaderProps {
  // True while the AI works. False plays the closing part (~2.5 s), then onDone
  loading: boolean;
  onDone?: () => void;
  // What is happening, e.g. "Writing your material…"
  label: string;
  hint?: string;
  // The nightingale at work, on the requests where it shows up
  mascot?: ReactNode;
  className?: string;
}

// Shown in a modal while it waits for the AI: the logo gathers a shell of dust, which scatters once the answer is in
export const AiLoader: FC<AiLoaderProps> = ({ loading, onDone, label, hint, mascot, className }) => {
  const { theme } = useTheme();

  return (
    <div className={cn("flex flex-col items-center gap-3 py-2 text-center", className)}>
      <div className="size-40 sm:size-48">
        <Canvas loading={loading} onDone={onDone} theme={theme} size="100%" label={label} />
      </div>
      <div className="flex items-center justify-center gap-2">
        {mascot}
        {/* The loader itself tells screen readers */}
        <p aria-hidden className="font-medium text-balance text-neutral-800 dark:text-neutral-100">
          {label}
        </p>
      </div>
      {hint && <p className="max-w-sm text-sm text-pretty text-neutral-500 dark:text-neutral-400">{hint}</p>}
    </div>
  );
};

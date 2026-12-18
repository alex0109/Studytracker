"use client";

import { FC, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLatest } from "@/shared/hooks";
import { cn } from "@/shared/lib";
import { STUART_BOX, STUART_SIDE } from "../../model/side";
import {
  loopLimitOf,
  nextStep,
  passOrder,
  type PlaybackStep,
} from "../../model/playback";
import type { MascotPlay } from "../../model/mascot-machine";
import type {
  StuartAnimation,
  StuartAnimationName,
  StuartFrame,
} from "../../model/types";

type Animations = Record<StuartAnimationName, StuartAnimation>;

// The frames of every animation come in their own chunk after the page; until then he stands in the side pose
let framesRequest: Promise<Animations> | null = null;
const loadAnimations = () =>
  (framesRequest ??= import("../../model/frames").then(
    (module) => module.STUART_ANIMATIONS,
    (error) => {
      framesRequest = null;
      throw error;
    },
  ));

const useAnimations = () => {
  const [animations, setAnimations] = useState<Animations | null>(null);

  useEffect(() => {
    let alive = true;
    // Without the frames he only keeps the side pose: nothing to report
    loadAnimations().then(
      (loaded) => alive && setAnimations(loaded),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, []);

  return animations;
};

const Frame: FC<{ frame: StuartFrame }> = ({ frame }) => (
  <>
    {/* He is drawn for a dark background; on a light one a dark ring keeps him visible */}
    <path
      d={frame.outline}
      className="fill-neutral-700 dark:fill-transparent"
    />
    {frame.layers.map(([fill, d]) => (
      <path key={fill} d={d} fill={fill} />
    ))}
  </>
);

interface PlayerProps {
  animation: StuartAnimation;
  play: MascotPlay;
  reduceMotion: boolean;
  onEnd?: (seq: number) => void;
}

// One play of one animation; a new play mounts a new player, so it always starts on its first frame
const Player: FC<PlayerProps> = ({ animation, play, reduceMotion, onEnd }) => {
  const { reverse, still, seq } = play;
  const loopLimit = loopLimitOf(play.name);
  const order = useMemo(
    () => passOrder(animation, reverse),
    [animation, reverse],
  );
  const [step, setStep] = useState<PlaybackStep>({
    kind: "frame",
    position: 0,
  });
  const elapsed = useRef(0);
  const onEndRef = useLatest(onEnd);
  const frozen = still || reduceMotion;

  useEffect(() => {
    if (!frozen || still || loopLimit === null) return;
    // With reduced motion a move is over at once and its still frame stays; typing just keeps its frame
    onEndRef.current?.(seq);
  }, [frozen, still, loopLimit, seq, onEndRef]);

  useEffect(() => {
    if (frozen || step.kind === "end") return;
    if (order.length === 0) {
      onEndRef.current?.(seq);
      return;
    }
    const ms = animation.ms[order[step.position]];
    const timer = window.setTimeout(() => {
      elapsed.current += ms;
      const next = nextStep(
        animation,
        reverse,
        step.position,
        elapsed.current,
        loopLimit,
      );
      setStep(next);
      if (next.kind === "end") onEndRef.current?.(seq);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [frozen, step, order, animation, reverse, loopLimit, seq, onEndRef]);

  const last = order.length > 0 ? order[order.length - 1] : animation.still;
  const index = frozen
    ? animation.still
    : step.kind === "frame"
      ? (order[step.position] ?? animation.still)
      : step.show === "still"
        ? animation.still
        : last;

  return <Frame frame={animation.frames[index]} />;
};

interface StuartSpriteProps {
  play: MascotPlay;
  onEnd?: (seq: number) => void;
  // Screen pixels per pixel of the drawing: whole numbers keep the pixel art sharp
  scale?: number;
  className?: string;
}

// Stuart, drawn in crisp pixels. The box is the standing bird; signs, boards and Zz reach outside it, so the
// space he takes never changes. Decoration only: the control around him carries the name
export const StuartSprite: FC<StuartSpriteProps> = ({
  play,
  onEnd,
  scale = 2,
  className,
}) => {
  const animations = useAnimations();
  const reduceMotion = useReducedMotion() ?? false;
  const animation = animations?.[play.name];

  return (
    <svg
      viewBox={`0 0 ${STUART_BOX.width} ${STUART_BOX.height}`}
      width={STUART_BOX.width * scale}
      height={STUART_BOX.height * scale}
      shapeRendering="crispEdges"
      aria-hidden
      className={cn(
        "pointer-events-none shrink-0 select-none overflow-visible",
        className,
      )}
    >
      {animation ? (
        <Player
          key={play.seq}
          animation={animation}
          play={play}
          reduceMotion={reduceMotion}
          onEnd={onEnd}
        />
      ) : (
        <Frame frame={STUART_SIDE} />
      )}
    </svg>
  );
};

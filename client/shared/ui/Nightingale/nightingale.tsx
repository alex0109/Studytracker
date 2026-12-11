// SHARED-UI
"use client";

import { FC, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib";
import type { NightingaleFrame } from "./poses";

interface NightingaleProps {
  // One pose, or the frames of an animation. Pass a constant (e.g. NightingalePose.SINGING), so it isn't restarted
  pose: NightingaleFrame | readonly NightingaleFrame[];
  // Frames a second of an animation
  fps?: number;
  // After the last frame the animation goes on from this one, e.g. flapping on after the takeoff
  loopFrom?: number;
  // Screen pixels per pixel of the drawing: whole numbers keep the pixel art sharp
  scale?: number;
  // Read out by screen readers; without it the bird is only decoration
  label?: string;
  className?: string;
}

// The site's little helper, who does the AI requests. Pixel art: drawn crisp, a few frames a second at most,
// so it costs next to nothing on old devices. With reduced motion it keeps still on the first frame
export const Nightingale: FC<NightingaleProps> = ({ pose, fps = 4, loopFrom = 0, scale = 1, label, className }) => {
  const frames = Array.isArray(pose) ? (pose as readonly NightingaleFrame[]) : [pose as NightingaleFrame];
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState({ pose, index: 0 });
  // A new pose starts from its first frame
  const index = step.pose === pose ? Math.min(step.index, frames.length - 1) : 0;
  const animated = frames.length > 1 && !reduceMotion;

  useEffect(() => {
    if (!animated) return;
    const timer = window.setInterval(() => {
      setStep((current) => {
        const at = current.pose === pose ? current.index : -1;
        return { pose, index: at + 1 < frames.length ? at + 1 : loopFrom };
      });
    }, 1000 / fps);
    return () => window.clearInterval(timer);
  }, [animated, pose, frames.length, fps, loopFrom]);

  const frame = frames[index];

  return (
    <svg
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      width={frame.width * scale}
      height={frame.height * scale}
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 select-none", className)}
    >
      {/* The bird is drawn for a dark background; on a light one a dark ring keeps it visible */}
      <path d={frame.outline} className="fill-neutral-700 dark:fill-transparent" />
      {frame.layers.map(([fill, d]) => (
        <path key={fill} d={d} fill={fill} />
      ))}
    </svg>
  );
};

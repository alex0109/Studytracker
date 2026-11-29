// SHARED-UI

import { FC, ReactNode } from "react";
import { cn } from "@/shared/lib";

interface LaurelWreathProps {
  // Leaves grown, filled from the bottom up, left and right in turn
  leaves: number;
  // Places for leaves; the ones not grown yet are drawn faintly
  max: number;
  // A finished material: the branches grow on and meet at the top
  closed?: boolean;
  // Reserved for a future "exam passed" milestone: the newest leaf turns gold
  goldLeaf?: boolean;
  // Drawn in the middle, e.g. the monogram or a number
  children?: ReactNode;
  // Hide the places of leaves still to come, for a calmer picture on a card
  hideEmpty?: boolean;
  label: string;
  className?: string;
  // For drawings without the site's CSS, like share card images: an exact colour and size in pixels
  color?: string;
  size?: number;
}

type Side = "left" | "right";

const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 68;
// Screen angles: 0 is right, 90 is down. Like the logo, both branches start just beside the bottom,
// leave a gap at the top while open, and meet there once the material is finished
const START = 97;
const SWEEP_OPEN = 146;
const SWEEP_CLOSED = 171;
// Leaves grow on this part of a branch, as a share of the open sweep
const FIRST_LEAF = 0.1;
const LAST_LEAF = 0.96;
const STEM_WIDTH = 1.9;
// A leaf of the logo: an almond with a sharp tip, fuller on its outer side, base at 0,0, pointing up
const LEAF_LENGTH = 27;
const LEAF_WIDTH = 12;
const GOLD = "#d4a017";

const toRad = (deg: number) => (deg * Math.PI) / 180;
const at = (angle: number, radius: number) => ({
  x: CENTER + radius * Math.cos(toRad(angle)),
  y: CENTER + radius * Math.sin(toRad(angle)),
});
const angleOf = (side: Side, progress: number) =>
  side === "left" ? START + progress * SWEEP_OPEN : 180 - START - progress * SWEEP_OPEN;

const leafPath = (scale: number) => {
  const l = LEAF_LENGTH * scale;
  const w = LEAF_WIDTH * scale;
  return [
    "M0 0",
    `C ${w * 0.95} ${-l * 0.18}, ${w * 0.8} ${-l * 0.78}, 0 ${-l}`,
    `C ${-w * 0.42} ${-l * 0.72}, ${-w * 0.6} ${-l * 0.22}, 0 0`,
    "Z",
  ].join(" ");
};

// The stem as a thin filled shape, widest in the middle and sharp at both ends
const stemPath = (side: Side, sweep: number) => {
  const steps = 48;
  const outer: string[] = [];
  const inner: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = side === "left" ? START + t * sweep : 180 - START - t * sweep;
    const half = (STEM_WIDTH / 2) * Math.pow(Math.sin(Math.PI * t), 0.55);
    const a = at(angle, RADIUS + half);
    const b = at(angle, RADIUS - half);
    outer.push(`${a.x.toFixed(2)} ${a.y.toFixed(2)}`);
    inner.unshift(`${b.x.toFixed(2)} ${b.y.toFixed(2)}`);
  }

  return `M ${outer.join(" L ")} L ${inner.join(" L ")} Z`;
};

// The laurel of the logo: the same picture for the same props, in the page and on share cards.
// Monochrome in currentColor, so it is white on black or black on white with its surroundings
export const LaurelWreath: FC<LaurelWreathProps> = ({
  leaves,
  max,
  closed = false,
  goldLeaf = false,
  children,
  hideEmpty = false,
  label,
  className,
  color,
  size,
}) => {
  const paint = color ?? "currentColor";
  // Leaves come in pairs on each branch: an even number per branch
  const perBranch = Math.max(2, Math.ceil(Math.max(max, 2) / 4) * 2);
  const places = perBranch * 2;
  const grown = Math.max(0, Math.min(leaves, places));
  const pairs = perBranch / 2;

  const leafShapes = Array.from({ length: places }, (_, k) => {
    const side: Side = k % 2 === 0 ? "left" : "right";
    const index = Math.floor(k / 2);
    const pair = Math.floor(index / 2);
    const isOuter = index % 2 === 0;
    // The inner leaf of a pair sits a little higher up the stem, as in the logo
    const progress = FIRST_LEAF + ((pair + (isOuter ? 0 : 0.42)) / Math.max(pairs, 1)) * (LAST_LEAF - FIRST_LEAF);
    const angle = angleOf(side, progress);
    const base = at(angle, RADIUS);
    // Along the way the branch grows, leaning outwards (outer leaves) or inwards (inner ones)
    const lean = isOuter ? 40 : 24;
    const towardsOutside = side === "left" ? -1 : 1;
    const rotation = (side === "left" ? angle - 180 : angle) + towardsOutside * (isOuter ? lean : -lean);
    // Smaller towards the top, inner ones a little smaller than their outer pair
    const scale = (1 - 0.3 * (pair / Math.max(pairs - 1, 1))) * (isOuter ? 1 : 0.82);
    // The fuller edge faces away from the stem
    const mirror = (side === "left") === isOuter ? -1 : 1;
    const isGold = goldLeaf && grown > 0 && k === grown - 1;

    return { k, base, rotation, scale, mirror, isGrown: k < grown, isGold };
  });

  const sweep = closed ? SWEEP_CLOSED : SWEEP_OPEN;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={cn("text-neutral-900 dark:text-neutral-50", className)}
    >
      <path d={stemPath("left", sweep)} fill={paint} />
      <path d={stemPath("right", sweep)} fill={paint} />
      {leafShapes.map(({ k, base, rotation, scale, mirror, isGrown, isGold }) =>
        !isGrown && hideEmpty ? null : (
          <path
            key={k}
            d={leafPath(scale)}
            transform={`translate(${base.x.toFixed(2)} ${base.y.toFixed(2)}) rotate(${rotation.toFixed(2)}) scale(${mirror} 1)`}
            fill={isGold ? GOLD : isGrown ? paint : "none"}
            stroke={isGold ? GOLD : paint}
            strokeWidth={isGrown ? 0 : 0.8}
            opacity={isGrown ? 1 : 0.2}
          />
        ),
      )}
      {children && (
        <foreignObject x={CENTER - 46} y={CENTER - 46} width={92} height={92}>
          {/* Inline styles: the middle stays centred wherever the wreath is drawn, with or without the site's CSS */}
          <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            {children}
          </div>
        </foreignObject>
      )}
    </svg>
  );
};

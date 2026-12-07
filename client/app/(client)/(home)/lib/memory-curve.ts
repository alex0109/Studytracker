// The landing page's memory curves, drawn from the forgetting curve FSRS itself uses:
// recall after `days` for a memory that keeps 90% for `stability` days
const FACTOR = 19 / 81;
const DECAY = -0.5;

const recall = (days: number, stability: number) => (1 + (FACTOR * days) / stability) ** DECAY;

export const SPAN_DAYS = 30;

// Each review lands when recall has dropped to 90% and makes the memory last about three times
// longer, so with stabilities of 1, 3, 8 and 20 days the reviews fall on days 1, 4 and 12
const STABILITIES = [1, 3, 8, 20];
export const REVIEW_DAYS = [1, 4, 12];
export const TICK_DAYS = [0, ...REVIEW_DAYS, SPAN_DAYS];

export interface CurveFrame {
  width: number;
  height: number;
  padding: { top: number; right: number; bottom: number; left: number };
  // Recall at the bottom edge: 0 for an honest chart, higher to show the teeth of a decorative line
  floor?: number;
}

export const curveScale = ({ width, height, padding, floor = 0 }: CurveFrame) => {
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  return {
    // Square root of time: the first days, where most forgetting happens, get the most room
    x: (day: number) => padding.left + innerWidth * Math.sqrt(day / SPAN_DAYS),
    y: (value: number) =>
      padding.top + innerHeight * (1 - (Math.max(value, floor) - floor) / (1 - floor)),
  };
};

const round = (value: number) => Math.round(value * 10) / 10;

// Recall on a given day of the landing's example: with the reviews above, and with none at all
const STAGES = [0, ...REVIEW_DAYS].map((from, index) => ({ from, stability: STABILITIES[index] }));

export const recallWithReviews = (day: number) => {
  const stage = STAGES.findLast((item) => day >= item.from) ?? STAGES[0];
  return recall(day - stage.from, stage.stability);
};

export const recallWithoutReviews = (day: number) => recall(day, STABILITIES[0]);

// The timeline's spine: one stretch of both lines per day on the page, in a 100×100 box that is
// stretched to the height of that day. x runs from full memory (left) towards forgetting (right)
const SPINE_PAD = 10;
const SPINE_FLOOR = 0.3;
const spineX = (value: number) => round(SPINE_PAD + ((1 - value) / (1 - SPINE_FLOOR)) * (100 - 2 * SPINE_PAD));

export const spineSegment = (from: number, to: number) => {
  const steps = 16;
  const points = (value: (day: number) => number) =>
    Array.from({ length: steps + 1 }, (_, index) => {
      const day = from + ((to - from) * index) / steps;
      return `${spineX(value(day))} ${round((100 * index) / steps)}`;
    });

  const review = REVIEW_DAYS.includes(from);
  const [first, ...rest] = points(recallWithReviews);
  // A review starts the stretch with a jump back to full memory, from where the last one faded to
  const withReviews = `M${review ? `${spineX(recallWithReviews(from - 0.001))} 0L${first}` : first}L${rest.join("L")}`;
  const [ghostFirst, ...ghostRest] = points(recallWithoutReviews);

  return { withReviews, withoutReviews: `M${ghostFirst}L${ghostRest.join("L")}`, review, fullX: spineX(1) };
};

export const memoryCurves = (frame: CurveFrame) => {
  const { x, y } = curveScale(frame);
  const at = (day: number, value: number) => `${round(x(day))} ${round(y(value))}`;

  // Points spread evenly along the x axis, not the days, so the steep start stays smooth
  const decay = (from: number, to: number, stability: number) => {
    const steps = 24;
    const start = Math.sqrt(from / SPAN_DAYS);
    const end = Math.sqrt(to / SPAN_DAYS);

    return Array.from({ length: steps }, (_, index) => {
      const day = SPAN_DAYS * (start + ((end - start) * (index + 1)) / steps) ** 2;
      return `L${at(day, recall(day - from, stability))}`;
    }).join("");
  };

  const starts = [0, ...REVIEW_DAYS];
  const ends = [...REVIEW_DAYS, SPAN_DAYS];

  // Down while it fades, straight up at each review
  const withReviews =
    `M${at(0, 1)}` +
    starts
      .map((from, index) => (index > 0 ? `L${at(from, 1)}` : "") + decay(from, ends[index], STABILITIES[index]))
      .join("");

  const withoutReviews = `M${at(0, 1)}${decay(0, SPAN_DAYS, STABILITIES[0])}`;

  return {
    withReviews,
    withoutReviews,
    reviews: REVIEW_DAYS.map((day) => ({ day, x: round(x(day)), y: round(y(1)) })),
    ticks: TICK_DAYS.map((day) => ({ day, x: round(x(day)) })),
  };
};

import { ImageResponse } from "next/og";
import { memoryCurves } from "./(client)/(home)/lib/memory-curve";

// The picture shown when a link to the site is shared. English only: the bundled font
// covers Latin, and one image serves every language
export const alt = "Studytracker — learn it today, still know it in a month, with spaced repetition";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHIPS = ["Questions", "Words", "Today", "Groups", "Statistics"];

// The landing page's memory line along the bottom edge
const LINE = { width: 1200, height: 150, padding: { top: 20, right: 24, bottom: 20, left: 24 }, floor: 0.86 };
const line = memoryCurves(LINE);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          position: "relative",
          padding: "72px 96px",
          backgroundColor: "#fafafa",
          backgroundImage:
            // Each colour fades into its own transparent self: plain "transparent" is
            // transparent black and turned the blend grey
            "radial-gradient(circle at 12% 18%, rgba(198,196,255,1) 0%, rgba(198,196,255,0) 45%), radial-gradient(circle at 88% 12%, rgba(205,231,255,1) 0%, rgba(205,231,255,0) 42%), radial-gradient(circle at 80% 92%, rgba(255,208,205,1) 0%, rgba(255,208,205,0) 45%)",
          color: "#171717",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.75)",
            color: "#047857",
            fontSize: 26,
          }}
        >
          Spaced repetition with FSRS
        </div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 104, fontWeight: 700, letterSpacing: -3 }}>
          Studytracker
        </div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 46, color: "#404040" }}>
          Learn it today. Still know it in a month.
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 48 }}>
          {CHIPS.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 18,
                backgroundColor: "#171717",
                color: "#fafafa",
                fontSize: 26,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
        <svg
          width={LINE.width}
          height={LINE.height}
          viewBox={`0 0 ${LINE.width} ${LINE.height}`}
          style={{ position: "absolute", left: 0, bottom: 0 }}
        >
          <path d={line.withReviews} fill="none" stroke="#10b981" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          {line.reviews.map((review) => (
            <circle key={review.day} cx={review.x} cy={review.y} r={9} fill="#fafafa" stroke="#10b981" strokeWidth={5} />
          ))}
        </svg>
      </div>
    ),
    size,
  );
}

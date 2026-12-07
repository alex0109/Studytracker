import { FC } from "react";
import type { TFunction } from "i18next";
import { DefendCard } from "./defend-card";
import { FirstQuestion } from "./first-question";
import { GroupNudge } from "./group-nudge";
import { Intervals } from "./intervals";
import { LandingCta } from "./landing-cta";
import { Notes } from "./notes";
import { Retention } from "./retention";
import { DayHeading, TimelineDay } from "./timeline-day";
import { TodayPreview } from "./today-preview";

// The page is the first month of one article: what happens on the days something happens, with the
// memory line running down the side. Day 0 is the visitor's own at the top and again at the end
export const Landing: FC<{ t: TFunction }> = ({ t }) => (
  <div className="mx-auto w-full max-w-5xl pt-24 pr-5 pl-3 sm:pr-6 sm:pl-5 md:pt-36 lg:px-6">
    <TimelineDay id="start" day={0} tone="start" spine={[0, 1]} t={t}>
      <div className="flex flex-col gap-6">
        <h1
          id="landing-title"
          className="text-[2.25rem]! leading-[1.02]! font-semibold! tracking-[-0.04em] text-neutral-950 sm:text-6xl! lg:text-7xl! dark:text-white"
        >
          {/* One line per sentence where it fits; a long one balances its own lines */}
          {t("landing.top.title")
            .split(/(?<=[.!?])\s+/)
            .map((sentence) => (
              // The trailing space keeps the sentences apart in the heading's text for search and screen readers
              <span key={sentence} className="block text-balance">
                {`${sentence} `}
              </span>
            ))}
        </h1>
        <p className="max-w-xl text-lg text-neutral-600 text-pretty sm:text-xl dark:text-neutral-400">{t("landing.top.lead")}</p>
      </div>
      <LandingCta />
      <div className="pt-6">
        <FirstQuestion />
      </div>
    </TimelineDay>

    <TimelineDay id="day-1" day={1} tone="review" spine={[1, 4]} t={t}>
      <DayHeading id="day-1-title" day={1} title={t("landing.days.d1.title")} text={t("landing.days.d1.text")} t={t} />
      <DefendCard t={t} />
    </TimelineDay>

    <TimelineDay id="day-4" day={4} tone="review" spine={[4, 7]} t={t}>
      <DayHeading id="day-4-title" day={4} title={t("landing.days.d4.title")} text={t("landing.days.d4.text")} t={t} />
      <TodayPreview t={t} />
    </TimelineDay>

    <TimelineDay id="day-7" day={7} tone="group" spine={[7, 12]} t={t}>
      <DayHeading id="day-7-title" day={7} title={t("landing.days.d7.title")} text={t("landing.days.d7.text")} t={t} />
      <GroupNudge t={t} />
    </TimelineDay>

    <TimelineDay id="day-12" day={12} tone="review" spine={[12, 30]} t={t}>
      <DayHeading id="day-12-title" day={12} title={t("landing.days.d12.title")} text={t("landing.days.d12.text")} t={t} />
      <Intervals t={t} />
    </TimelineDay>

    <TimelineDay id="day-30" day={30} tone="stats" spine={[30, 36]} t={t}>
      <DayHeading id="day-30-title" day={30} title={t("landing.days.d30.title")} text={t("landing.days.d30.text")} t={t} />
      <Retention t={t} />
    </TimelineDay>

    {/* Back to day 0: the visitor's own */}
    <TimelineDay id="your-day-0" day={0} tone="you" t={t} last>
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 className="text-4xl! leading-[1.05]! font-semibold! tracking-[-0.035em] text-balance sm:text-5xl!">
          {t("landing.closing.title")}
        </h2>
        <p className="text-lg text-neutral-600 text-pretty dark:text-neutral-400">{t("landing.closing.text")}</p>
      </div>
      <LandingCta />
    </TimelineDay>

    <Notes t={t} />
  </div>
);

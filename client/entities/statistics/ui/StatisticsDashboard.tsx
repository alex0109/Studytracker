"use client";

import { MotionConfig, motion } from "framer-motion";
import { OverviewStamp } from "./OverviewStamp";
import { AttemptTrendChart } from "./AttemptTrendChart";
import { FlashcardAnswersCard } from "./FlashcardAnswersCard";
import { DifficultyRings } from "./DifficultyRings";
import { ConfidenceCalibrationBars } from "./ConfidenceCalibrationBars";
import { TagPerformanceList } from "./TagPerformanceList";
import { StudyStreakStrip } from "./StudyStreakStrip";
import { stagger } from "./../lib/motion";

export function StatisticsDashboard() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="mx-auto grid w-full max-w-5xl gap-6 md:grid-cols-2"
      >
        {/* The streak first: it is what changes every day */}
        <StudyStreakStrip />
        <OverviewStamp />
        <AttemptTrendChart />
        <FlashcardAnswersCard />
        <DifficultyRings />
        <ConfidenceCalibrationBars />
        <TagPerformanceList />
      </motion.div>
    </MotionConfig>
  );
}

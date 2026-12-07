"use client";

import { FC } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  LuArrowRight,
  LuCircleHelp,
  LuHeadphones,
  LuLanguages,
  LuLibraryBig,
  LuNotebookPen,
  LuPlay,
  LuPlus,
  LuSparkles,
} from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { AddMaterialModal } from "@/features/material/create-material";
import { ICreatedMaterial } from "@/entities/material";

interface Tile {
  icon: IconType;
  // Where it floats; on a phone the buttons fill the width, so only the top corners keep theirs
  place: string;
  tone: string;
  rotate: number;
  delay: number;
}

// What a material grows into: notes, questions, words, a video, a podcast
const TILES: Tile[] = [
  { icon: LuNotebookPen, place: "left-[7%] top-[12%]", tone: "text-emerald-600 dark:text-emerald-400", rotate: -8, delay: 0 },
  { icon: LuCircleHelp, place: "right-[8%] top-[16%]", tone: "text-sky-600 dark:text-sky-400", rotate: 7, delay: 0.6 },
  { icon: LuLanguages, place: "hidden sm:flex left-[10%] bottom-[12%]", tone: "text-violet-600 dark:text-violet-400", rotate: 6, delay: 1.2 },
  { icon: LuPlay, place: "hidden sm:flex right-[6%] bottom-[14%]", tone: "text-amber-600 dark:text-amber-400", rotate: -6, delay: 0.3 },
  { icon: LuHeadphones, place: "hidden md:flex left-[20%] top-[44%]", tone: "text-teal-600 dark:text-teal-400", rotate: 10, delay: 0.9 },
  { icon: LuSparkles, place: "hidden md:flex right-[19%] top-[48%]", tone: "text-emerald-500 dark:text-emerald-300", rotate: -10, delay: 1.5 },
];

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 24 } },
};

// No materials yet: one clear first step to the library, and making one's own right under it
export const MaterialsEmpty: FC<{ onCreated: (created: ICreatedMaterial) => void }> = ({ onCreated }) => {
  const { t } = useTranslation();

  return (
    <MotionConfig reducedMotion="user">
      {/* clip, not hidden: a hidden box still scrolls when a button inside is scrolled into view,
          and the glow below the edge left room for the content to slide up out of sight */}
      <section className="relative isolate flex min-h-[30rem] w-full items-center justify-center overflow-clip rounded-2xl px-5 py-14 sm:min-h-[34rem] sm:px-8">
        {/* Light behind the buttons and a faint dot grid that fades out to the edges */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/10" />
          <div className="absolute -right-24 -top-28 size-72 rounded-full bg-sky-200/50 blur-3xl dark:bg-sky-500/10" />
          <div className="absolute -bottom-28 -left-24 size-72 rounded-full bg-amber-100/70 blur-3xl dark:bg-amber-500/5" />
          <div className="absolute inset-0 bg-[radial-gradient(circle,var(--color-neutral-300)_1px,transparent_1px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_at_center,black_25%,transparent_70%)] dark:bg-[radial-gradient(circle,var(--color-neutral-700)_1px,transparent_1px)]" />
        </div>

        {TILES.map(({ icon: Icon, place, tone, rotate, delay }) => (
          <motion.span
            key={place}
            aria-hidden
            initial={{ opacity: 0, scale: 0.6, rotate }}
            animate={{ opacity: 1, scale: 1, rotate, y: [0, -9, 0] }}
            transition={{
              opacity: { duration: 0.4, delay: 0.2 + delay / 3 },
              scale: { type: "spring", stiffness: 260, damping: 18, delay: 0.2 + delay / 3 },
              y: { duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay },
            }}
            className={cn(
              "absolute -z-10 flex size-10 items-center justify-center rounded-2xl bg-white/90 shadow-md shadow-neutral-900/5 ring-1 ring-neutral-200/80 sm:size-12 dark:bg-neutral-800/90 dark:shadow-black/30 dark:ring-neutral-700/80",
              place,
              tone,
            )}
          >
            <Icon className="size-5" />
          </motion.span>
        ))}

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          className="flex w-full max-w-md flex-col items-center text-center"
        >
          <motion.span
            variants={rise}
            aria-hidden
            className="relative mb-5 flex size-16 items-center justify-center rounded-3xl bg-linear-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-600/30"
          >
            <span className="absolute inset-0 rounded-3xl ring-4 ring-emerald-400/20 motion-safe:animate-ping [animation-duration:2.8s]" />
            <LuLibraryBig className="size-8" />
          </motion.span>

          <motion.h2
            variants={rise}
            className="text-2xl! font-semibold! tracking-tight text-balance text-neutral-900 sm:text-3xl! dark:text-neutral-50"
          >
            {t("materials.emptyHero.title")}
          </motion.h2>
          <motion.p variants={rise} className="mt-2 text-balance text-neutral-600 dark:text-neutral-400">
            {t("materials.emptyHero.text")}
          </motion.p>

          {/* The main way in: a soft glow breathes behind it, the shine crosses it on hover */}
          <motion.div variants={rise} className="relative mt-8 w-full">
            <motion.span
              aria-hidden
              className="absolute -inset-1.5 rounded-[1.4rem] bg-emerald-400/40 blur-xl dark:bg-emerald-500/25"
              animate={{ opacity: [0.45, 0.9, 0.45] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <Link
              href="/library"
              className="group relative flex w-full items-center gap-4 overflow-clip rounded-2xl bg-emerald-600 px-4 py-4 text-left text-white shadow-lg shadow-emerald-700/25 outline-none transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-700/30 focus-visible:ring-4 focus-visible:ring-emerald-400/50 active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none sm:px-5 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[450%] motion-reduce:hidden"
              />
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
                <LuLibraryBig aria-hidden className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base font-semibold leading-snug text-balance sm:text-lg">
                  {t("materials.emptyHero.library")}
                </span>
                <span className="mt-0.5 text-sm text-emerald-50/85">{t("materials.emptyHero.libraryHint")}</span>
              </span>
              <LuArrowRight
                aria-hidden
                className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          <motion.div variants={rise} className="my-4 flex w-full items-center gap-3 text-xs text-neutral-400 dark:text-neutral-500">
            <span aria-hidden className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
            {t("materials.emptyHero.or")}
            <span aria-hidden className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
          </motion.div>

          <motion.div variants={rise} className="w-full">
            <AddMaterialModal
              onCreated={onCreated}
              trigger={(open) => (
                <button
                  type="button"
                  onClick={open}
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-neutral-300 bg-white/80 px-5 py-3 text-sm font-medium text-neutral-800 shadow-xs outline-none backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-700 hover:shadow-md focus-visible:ring-4 focus-visible:ring-emerald-400/40 active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none sm:w-auto sm:text-base dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-100 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
                >
                  <span className="flex size-6 items-center justify-center rounded-lg bg-neutral-100 transition duration-300 group-hover:rotate-90 group-hover:bg-emerald-100 dark:bg-neutral-800 dark:group-hover:bg-emerald-500/15">
                    <LuPlus aria-hidden className="size-4" />
                  </span>
                  {t("materials.emptyHero.create")}
                </button>
              )}
            />
          </motion.div>
        </motion.div>
      </section>
    </MotionConfig>
  );
};

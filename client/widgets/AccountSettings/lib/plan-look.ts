import type { IconType } from "react-icons";
import { LuCrown, LuSparkles, LuSprout, LuUsers } from "react-icons/lu";
import type { SubscriptionTierEnum } from "@/entities/ai";

// The plan's icon and colours, the same as on the plan page
export const PLAN_LOOK: Record<`${SubscriptionTierEnum}`, { icon: IconType; tile: string; badge: string }> = {
  Free: {
    icon: LuSprout,
    tile: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    badge: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  },
  Plus: {
    icon: LuSparkles,
    tile: "bg-emerald-600 text-white",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  Duo: {
    icon: LuUsers,
    tile: "bg-violet-600 text-white",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  },
  Pro: {
    icon: LuCrown,
    tile: "bg-amber-500 text-white",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
};

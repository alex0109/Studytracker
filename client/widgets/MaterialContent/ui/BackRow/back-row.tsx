import { FC } from "react";
import { LuChevronLeft } from "react-icons/lu";

interface BackRowProps {
  label: string;
  onClick: () => void;
}

// Leaves an open note or dictionary and returns to the list of its kind
export const BackRow: FC<BackRowProps> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group inline-flex min-h-10 items-center gap-1 self-start rounded-xl pr-2 text-sm font-medium text-neutral-500 outline-none transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-400/60 sm:min-h-0 dark:text-neutral-400 dark:hover:text-white"
  >
    <LuChevronLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
    {label}
  </button>
);

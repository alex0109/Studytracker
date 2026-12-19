// SHARED-UI
"use client";

import { createContext, FC, ReactNode, useContext, useState } from "react";
import { createPortal } from "react-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { LuX } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/lib";
import { useScrollEdges } from "./use-scroll-edges";

const SIZES = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-xl",
} as const;

const TONES = {
  neutral: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  danger: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  ai: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
} as const;

const EDGE_LINE = "border-neutral-200 dark:border-neutral-800";

// The footer's element, for actions rendered from inside the body (see ModalFooter)
const FooterSlot = createContext<HTMLElement | null>(null);

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  // A badge above the title: it says at a glance what kind of window this is
  icon?: ReactNode;
  tone?: keyof typeof TONES;
  // The action buttons. They share the row in equal parts, the main one goes last
  footer?: ReactNode;
  size?: keyof typeof SIZES;
  // Radix focuses the first control on open; a search field there would pop a phone's keyboard over the list
  onOpenAutoFocus?: (event: Event) => void;
  children?: ReactNode;
}

// One frame for every dialog: header, scrolling body, buttons pinned at the bottom.
// On a phone it is a sheet along the bottom edge, where the thumb already is; from sm up a centred card.
// Radix keeps focus inside, closes on Escape and locks the page scroll behind it
export const Modal: FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  icon,
  tone = "neutral",
  footer,
  size = "sm",
  onOpenAutoFocus,
  children,
}) => {
  const { t } = useTranslation();
  const [footerNode, setFooterNode] = useState<HTMLDivElement | null>(null);
  const [setBodyNode, edges] = useScrollEdges();

  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-neutral-950/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          // Without a description Radix would point aria-describedby at nothing and warn
          {...(description ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={onOpenAutoFocus}
          className={cn(
            "fixed z-50 flex flex-col bg-white shadow-2xl shadow-neutral-950/10 outline-none dark:bg-neutral-900 dark:shadow-black/40",
            "border-t border-neutral-200/80 dark:border-neutral-800 sm:border",
            // Phone: full width along the bottom, clear of the home indicator, a strip of page left above
            "bottom-0 left-0 right-0 max-h-[calc(100dvh-1rem)] w-full rounded-t-[1.75rem] pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
            "sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:pb-6",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
            "duration-300 ease-out max-sm:data-[state=open]:slide-in-from-bottom max-sm:data-[state=closed]:slide-out-to-bottom",
            "sm:duration-200 sm:data-[state=open]:zoom-in-95 sm:data-[state=closed]:zoom-out-95",
            SIZES[size],
          )}
        >
          <FooterSlot.Provider value={footerNode}>
            {/* The line under it shows once the body is scrolled */}
            <div
              className={cn(
                "flex shrink-0 flex-col items-center gap-1.5 border-b px-5 pb-4 text-center transition-colors sm:px-6",
                edges.above ? EDGE_LINE : "border-transparent",
              )}
            >
              {icon && (
                <span
                  aria-hidden
                  className={cn("mb-2 flex size-11 items-center justify-center rounded-2xl text-xl", TONES[tone])}
                >
                  {icon}
                </span>
              )}
              {/* Side padding keeps a long title clear of the close button */}
              <Dialog.Title className="px-8 text-lg font-semibold leading-snug text-balance text-neutral-900 sm:px-6 dark:text-neutral-50">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="px-8 text-sm text-pretty text-neutral-500 sm:px-6 dark:text-neutral-400">
                  {description}
                </Dialog.Description>
              )}
            </div>

            {/* Full width, so the scrollbar sits at the edge; the padding leaves room for focus rings.
                overscroll-contain: a swipe that reaches the end doesn't scroll the page behind */}
            {children && (
              <div ref={setBodyNode} className="min-h-0 overflow-y-auto overscroll-contain px-5 py-1 sm:px-6">
                <div>{children}</div>
              </div>
            )}

            {/* Always in the tree, so ModalFooter has somewhere to go; hidden while empty.
                Side by side from 400px. Stacked on narrower phones with the main button at the bottom, in
                thumb reach, except for danger, where Cancel takes that spot and a slip can't delete */}
            <div
              ref={setFooterNode}
              className={cn(
                "flex shrink-0 gap-2 border-t px-5 transition-colors empty:hidden sm:px-6",
                "min-[400px]:flex-row min-[400px]:gap-3 min-[400px]:*:flex-1",
                tone === "danger" ? "flex-col-reverse" : "flex-col",
                children ? "pt-4" : "pt-1",
                edges.below ? EDGE_LINE : "border-transparent",
              )}
            >
              {footer}
            </div>
          </FooterSlot.Provider>

          {/* 40px on a phone, the size of a fingertip */}
          <Dialog.Close
            aria-label={t("common.close")}
            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 sm:right-4 sm:top-4 sm:size-8 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 dark:focus-visible:ring-neutral-600"
          >
            <LuX aria-hidden className="size-5 sm:size-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

// Buttons rendered from inside the body, for a form whose actions depend on its own state, end up in
// the pinned footer. They are outside the <form> there, so a submit button needs form={id}
export const ModalFooter: FC<{ children: ReactNode }> = ({ children }) => {
  const node = useContext(FooterSlot);
  return node ? createPortal(children, node) : null;
};

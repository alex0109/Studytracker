"use client";

import { FC, PointerEvent, ReactNode, RefObject, useId, useRef, useState } from "react";
import { Popover } from "radix-ui";
import { LuInfo } from "react-icons/lu";
import { cn } from "@/shared/lib";

interface InfoTooltipProps {
  // One or two short sentences. Never errors, limits, money or what the current step needs: those stay on screen
  text: ReactNode;
  // Name of the ⓘ button, or of the wrapped element when it has no words of its own
  label?: string;
  // The element the text is about; without it a small ⓘ button
  children?: ReactNode;
  // A wrapped element that can't take focus itself (a disabled button) is reached through the wrapper
  focusable?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}

// Secondary text that would crowd the screen. Opens on hover, keyboard focus and a tap (phones have no hover);
// closes on Escape, a tap elsewhere or when focus leaves. No focus trap; screen readers read it as the description
export const InfoTooltip: FC<InfoTooltipProps> = ({ text, label, children, focusable = false, side = "top", className }) => {
  const [open, setOpen] = useState(false);
  const descriptionId = useId();
  // A mouse opens it by hovering; its click must not close what the hover just opened
  const pointer = useRef<string>("");
  const anchor = useRef<HTMLElement>(null);
  // The element itself is not "outside": a click or tap on it is handled by onClick, not by dismissing
  const isOnAnchor = (target: EventTarget | null) => !!target && !!anchor.current?.contains(target as Node);

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setOpen(true);
  };
  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setOpen(false);
  };
  const onPointerDown = (event: PointerEvent) => {
    pointer.current = event.pointerType;
  };
  const onClick = () => {
    if (pointer.current !== "mouse") setOpen((value) => !value);
    pointer.current = "";
  };

  const triggerProps = {
    "aria-describedby": descriptionId,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onClick,
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        {children ? (
          <span
            {...triggerProps}
            ref={anchor as RefObject<HTMLSpanElement>}
            tabIndex={focusable ? 0 : undefined}
            aria-label={label}
            // A disabled button fires no pointer events: the wrapper gets them instead
            className={cn("inline-flex [&>button:disabled]:pointer-events-none", className)}
          >
            {children}
          </span>
        ) : (
          <button
            {...triggerProps}
            ref={anchor as RefObject<HTMLButtonElement>}
            type="button"
            aria-label={label}
            className={cn(
              // 32 px to see, 44 px to tap: the invisible ring around it takes the finger too
              "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition before:absolute before:-inset-1.5 before:content-[''] hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
              className,
            )}
          >
            <LuInfo aria-hidden />
          </button>
        )}
      </Popover.Anchor>
      {/* Always there for screen readers, whether the bubble is open or not */}
      <span id={descriptionId} className="sr-only">
        {text}
      </span>
      <Popover.Portal>
        <Popover.Content
          side={side}
          sideOffset={6}
          collisionPadding={12}
          aria-hidden
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => isOnAnchor(event.target) && event.preventDefault()}
          onFocusOutside={(event) => isOnAnchor(event.target) && event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          className="z-50 max-w-64 rounded-xl bg-neutral-900 px-3 py-2 text-xs leading-relaxed text-white shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none dark:bg-neutral-100 dark:text-neutral-900"
        >
          {text}
          <Popover.Arrow className="fill-neutral-900 dark:fill-neutral-100" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

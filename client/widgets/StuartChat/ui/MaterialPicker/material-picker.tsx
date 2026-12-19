"use client";

import { FC, forwardRef, ComponentPropsWithoutRef, useRef, useState } from "react";
import { Popover } from "radix-ui";
import { LuBookOpen, LuChevronUp, LuX } from "react-icons/lu";
import { Modal } from "@/shared/ui";
import { useMediaQuery } from "@/shared/hooks";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { IMaterialResponse, MATERIAL_TYPE_ICONS } from "@/entities/material";
import { MaterialList } from "./material-list";

interface MaterialPickerProps {
  materials: IMaterialResponse[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  value: string | null;
  onChange: (id: string | null) => void;
  // After a pick, e.g. back to the message box
  onPicked?: () => void;
}

// Forwards what Popover.Trigger adds (ref, aria-expanded, onClick) to the pill
const Pill = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button"> & { material: IMaterialResponse | null }>(
  ({ material, className, ...props }, ref) => {
    const { t } = useTranslation();
    const TypeIcon = material ? (MATERIAL_TYPE_ICONS[material.type] ?? LuBookOpen) : LuBookOpen;

    return (
      <button
        ref={ref}
        type="button"
        aria-haspopup="dialog"
        aria-label={material ? t("stuart.chat.picker.change", { title: material.title }) : undefined}
        className={cn(
          "flex min-w-0 items-center gap-1.5 rounded-full text-sm transition outline-none focus-visible:ring-2 max-sm:min-h-11",
          material
            ? "py-1.5 pr-1 pl-2.5 font-medium hover:bg-emerald-100/70 focus-visible:ring-emerald-400 dark:hover:bg-emerald-900/40"
            : "border border-neutral-200 bg-neutral-50/70 px-3 py-1.5 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-neutral-300 dark:border-neutral-700 dark:bg-neutral-800/50 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 dark:focus-visible:ring-neutral-600",
          className,
        )}
        {...props}
      >
        <TypeIcon aria-hidden className="shrink-0" />
        <span className="truncate">{material ? material.title : t("stuart.chat.picker.pick")}</span>
        {!material && <LuChevronUp aria-hidden className="-mr-0.5 shrink-0 text-neutral-400" />}
      </button>
    );
  },
);
Pill.displayName = "MaterialPill";

// What the conversation is about, in the message box's toolbar. The chosen material shows as a green chip with
// its own ✕; a tap opens the list: a card above the box on a computer, a sheet from the bottom on a phone.
// The toolbar is the box's bottom edge, so nothing here comes near Stuart, who sits on the top edge
export const MaterialPicker: FC<MaterialPickerProps> = ({
  materials,
  isPending,
  isError,
  onRetry,
  value,
  onChange,
  onPicked,
}) => {
  const { t } = useTranslation();
  const phone = useMediaQuery("(max-width: 639px)");
  const [open, setOpen] = useState(false);
  const picked = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const material = materials?.find((item) => item.id === value) ?? null;

  const pick = (id: string | null) => {
    onChange(id);
    picked.current = true;
    setOpen(false);
  };

  // Focus goes back to the message box after a pick, to the pill after Escape or a tap outside
  const afterClose = (event: Event) => {
    if (!picked.current) return;
    picked.current = false;
    event.preventDefault();
    onPicked?.();
  };

  const listProps = {
    materials,
    isPending,
    isError,
    onRetry,
    value: material?.id ?? null,
    onPick: pick,
  };

  const pill = phone ? (
    <Pill ref={trigger} material={material} aria-expanded={open} onClick={() => setOpen(true)} />
  ) : (
    <Popover.Trigger asChild>
      <Pill ref={trigger} material={material} />
    </Popover.Trigger>
  );

  const chip = (
    <div
      className={cn(
        "flex min-w-0 items-center",
        material &&
          "rounded-full border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-100",
      )}
    >
      {pill}
      {material && (
        <button
          type="button"
          aria-label={t("stuart.chat.picker.clear")}
          title={t("stuart.chat.picker.clear")}
          onClick={() => {
            onChange(null);
            // The chip is gone: the pill in its place takes the focus
            requestAnimationFrame(() => trigger.current?.focus());
          }}
          className="mr-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-emerald-700 transition outline-none hover:bg-emerald-100 hover:text-emerald-900 focus-visible:ring-2 focus-visible:ring-emerald-400 max-sm:size-10 dark:text-emerald-300 dark:hover:bg-emerald-900/50 dark:hover:text-emerald-100"
        >
          <LuX aria-hidden />
        </button>
      )}
    </div>
  );

  if (phone) {
    return (
      <>
        {chip}
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={t("stuart.chat.picker.title")}
          description={t("stuart.chat.picker.text")}
          size="md"
          // The list, not the search field: focusing that would cover the list with the keyboard
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            list.current?.focus({ preventScroll: true });
          }}
        >
          <MaterialList {...listProps} variant="sheet" listRef={list} />
        </Modal>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>{chip}</Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          aria-label={t("stuart.chat.picker.title")}
          onCloseAutoFocus={afterClose}
          className="z-50 flex max-h-[min(30rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl shadow-neutral-950/10 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2 motion-reduce:animate-none dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/40"
        >
          <div className="px-4 pt-3.5 pb-2.5">
            <p className="font-semibold text-neutral-900 dark:text-neutral-50">{t("stuart.chat.picker.title")}</p>
            <p className="text-xs text-pretty text-neutral-500 dark:text-neutral-400">{t("stuart.chat.picker.text")}</p>
          </div>
          <MaterialList {...listProps} variant="popover" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

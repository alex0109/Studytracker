"use client";

import {
  FC,
  KeyboardEvent,
  ReactNode,
  Ref,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  LuBookOpen,
  LuCheck,
  LuMessagesSquare,
  LuSearch,
  LuTriangleAlert,
  LuX,
} from "react-icons/lu";
import { Button, Skeleton } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import {
  IMaterialResponse,
  MATERIAL_TYPE_ICONS,
  STATUS_LOOK,
} from "@/entities/material";
import { findMaterials, MatchRange } from "../../lib/find-materials";

// A search field only pays off once the list no longer fits at a glance
const SEARCH_FROM = 6;

const marked = (title: string, ranges: MatchRange[]) => {
  if (ranges.length === 0) return title;
  const parts: ReactNode[] = [];
  let at = 0;
  for (const { start, end } of ranges) {
    if (start > at) parts.push(title.slice(at, start));
    parts.push(
      <mark
        key={start}
        className="rounded-sm bg-amber-100 text-inherit dark:bg-amber-400/25"
      >
        {title.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  parts.push(title.slice(at));
  return parts;
};

interface MaterialListProps {
  materials: IMaterialResponse[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  value: string | null;
  onPick: (id: string | null) => void;
  // The phone sheet scrolls as a whole; the desktop card scrolls only the list
  variant: "popover" | "sheet";
  listRef?: Ref<HTMLDivElement>;
}

// The choice of what the chat is about: "no material" first, then the materials worked on last. A combobox
// for the keyboard: arrows move, Enter picks, Escape closes (the popover or sheet around it handles that)
export const MaterialList: FC<MaterialListProps> = ({
  materials,
  isPending,
  isError,
  onRetry,
  value,
  onPick,
  variant,
  listRef,
}) => {
  const { t } = useTranslation();
  const id = useId();
  const [query, setQuery] = useState("");
  const all = useMemo(() => materials ?? [], [materials]);
  const matches = useMemo(() => findMaterials(all, query), [all, query]);
  const searchable = all.length >= SEARCH_FROM;
  const searching = query.trim().length > 0;

  // null is "no material"; it is offered only while nothing is typed
  const options: (string | null)[] = [
    ...(searching ? [] : [null]),
    ...matches.map((match) => match.item.id),
  ];
  const [active, setActive] = useState(() =>
    Math.max(0, options.indexOf(value)),
  );
  const optionId = (index: number) => `${id}-option-${index}`;
  const current = Math.min(active, options.length - 1);

  useEffect(() => {
    document
      .getElementById(`${id}-option-${current}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [current, id]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (options.length === 0) return;
    const fromList = event.currentTarget.getAttribute("role") === "listbox";
    const move = (to: number) => {
      event.preventDefault();
      setActive((to + options.length) % options.length);
    };
    if (event.key === "ArrowDown") move(current + 1);
    else if (event.key === "ArrowUp") move(current - 1);
    // In the search field Home and End move the caret
    else if (event.key === "Home" && fromList) move(0);
    else if (event.key === "End" && fromList) move(options.length - 1);
    else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onPick(options[current]);
    }
  };

  const sheet = variant === "sheet";
  const row = cn(
    "flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 text-left transition-colors",
    sheet ? "py-2.5" : "py-2",
  );
  const tile =
    "flex size-9 shrink-0 items-center justify-center rounded-xl text-[1.05rem]";

  if (isPending) {
    return (
      <div className={cn("flex flex-col gap-1", sheet ? "pb-2" : "p-2")}>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 px-2 py-2">
            <Skeleton className="size-9 rounded-xl" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/3 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-col items-center gap-3 text-center",
          sheet ? "py-8" : "px-4 py-8",
        )}
      >
        <span
          className={cn(
            tile,
            "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
          )}
        >
          <LuTriangleAlert aria-hidden />
        </span>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          {t("stuart.chat.picker.error")}
        </p>
        <Button size="sm" variant="outline" onClick={onRetry}>
          {t("stuart.chat.retry")}
        </Button>
      </div>
    );
  }

  if (all.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-2 text-center",
          sheet ? "pt-4 pb-6" : "px-5 pt-4 pb-6",
        )}
      >
        <span
          className={cn(
            tile,
            "size-12 rounded-2xl bg-emerald-100 text-xl text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
          )}
        >
          <LuBookOpen aria-hidden />
        </span>
        <p className="mt-1 font-medium text-neutral-900 dark:text-neutral-50">
          {t("stuart.chat.picker.emptyTitle")}
        </p>
        <p className="max-w-xs text-sm text-pretty text-neutral-500 dark:text-neutral-400">
          {t("stuart.chat.picker.emptyText")}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button asChild size="sm">
            <Link href="/materials">{t("stuart.chat.picker.emptyAction")}</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/library">{t("nav.library")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const activeId = options.length > 0 ? optionId(current) : undefined;

  return (
    <div className={cn("flex min-h-0 flex-col", !sheet && "flex-1")}>
      {searchable && (
        <div
          className={cn(
            "relative z-10 bg-white pb-2 dark:bg-neutral-900",
            sheet ? "sticky top-0 pt-1" : "px-3",
          )}
        >
          <LuSearch
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-400",
              sheet ? "left-3 -mt-0.5" : "left-6 -mt-1",
            )}
          />
          <input
            type="search"
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label={t("stuart.chat.picker.search")}
            placeholder={t("stuart.chat.picker.search")}
            value={query}
            enterKeyHint="go"
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pr-10 pl-9 text-base outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white sm:h-10 sm:text-sm dark:border-neutral-700 dark:bg-neutral-800/60 dark:focus:border-neutral-500 dark:focus:bg-neutral-900 [&::-webkit-search-cancel-button]:hidden"
          />
          {searching && (
            <button
              type="button"
              aria-label={t("stuart.chat.picker.clearSearch")}
              onClick={(event) => {
                setQuery("");
                setActive(0);
                (event.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
              }}
              className={cn(
                "absolute top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-700 dark:hover:text-neutral-200",
                sheet ? "right-1.5 -mt-0.5" : "right-4.5 -mt-1",
              )}
            >
              <LuX aria-hidden />
            </button>
          )}
        </div>
      )}

      <div
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label={t("stuart.chat.picker.yours")}
        // With a search field the field keeps focus and points at the active line
        tabIndex={searchable ? -1 : 0}
        aria-activedescendant={searchable ? undefined : activeId}
        onKeyDown={onKeyDown}
        className={cn(
          "flex flex-col outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 focus-visible:ring-inset dark:focus-visible:ring-neutral-600",
          sheet
            ? cn("pb-2", searchable && "min-h-[min(55dvh,26rem)]")
            : "min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2",
        )}
      >
        {!searching && (
          <div
            id={optionId(0)}
            role="option"
            aria-selected={value === null}
            onClick={() => onPick(null)}
            onPointerMove={() => setActive(0)}
            className={cn(
              row,
              current === 0 && "bg-neutral-100 dark:bg-neutral-800",
            )}
          >
            <span
              className={cn(
                tile,
                "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
                current === 0 && "bg-white dark:bg-neutral-700",
              )}
            >
              <LuMessagesSquare aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
                {t("stuart.chat.noMaterial")}
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {t("stuart.chat.picker.noneHint")}
              </span>
            </span>
            {value === null && (
              <LuCheck
                aria-hidden
                className="shrink-0 text-emerald-600 dark:text-emerald-400"
              />
            )}
          </div>
        )}

        {matches.length > 0 && (
          <div
            aria-hidden
            className="flex items-baseline justify-between px-2 pt-3 pb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            <span>{t("stuart.chat.picker.yours")}</span>
            <span className="tabular-nums">{matches.length}</span>
          </div>
        )}

        {matches.map(({ item, ranges }, position) => {
          const index = position + (searching ? 0 : 1);
          const TypeIcon = MATERIAL_TYPE_ICONS[item.type] ?? LuBookOpen;
          const selected = item.id === value;
          const isActive = index === current;

          return (
            <div
              key={item.id}
              id={optionId(index)}
              role="option"
              aria-selected={selected}
              onClick={() => onPick(item.id)}
              onPointerMove={() => setActive(index)}
              className={cn(
                row,
                isActive && "bg-neutral-100 dark:bg-neutral-800",
              )}
            >
              <span
                className={cn(
                  tile,
                  selected
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
                  isActive && !selected && "bg-white dark:bg-neutral-700",
                )}
              >
                <TypeIcon aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="line-clamp-2 text-sm leading-snug font-medium break-words text-neutral-900 dark:text-neutral-50">
                  {marked(item.title, ranges)}
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="truncate">
                    {t(`materials.types.${item.type}`).replace(
                      /^[^\p{L}]+/u,
                      "",
                    )}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      STATUS_LOOK[item.status]?.dot ?? "bg-neutral-400",
                    )}
                  />
                  <span className="truncate">
                    {t(`materials.statuses.${item.status}`)}
                  </span>
                </span>
              </span>
              {selected && (
                <LuCheck
                  aria-hidden
                  className="shrink-0 text-emerald-600 dark:text-emerald-400"
                />
              )}
            </div>
          );
        })}

        {searching && matches.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-center gap-1 px-4 py-8 text-center"
          >
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
              {t("stuart.chat.picker.noResults", { query: query.trim() })}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t("stuart.chat.picker.noResultsHint")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

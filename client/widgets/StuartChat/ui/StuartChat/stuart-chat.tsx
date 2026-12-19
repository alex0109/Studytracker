"use client";

import {
  FC,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { LuArrowUp, LuLock, LuPlus, LuSquare } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { useLanguage, useTranslation } from "@/shared/i18n";
import { cn, formatDateTime } from "@/shared/lib";
import { useMaterialAll } from "@/entities/material";
import { StuartSprite, useStuartMascot } from "@/entities/stuart";
import { invitationText } from "@/features/stuart/initiative";
import { useStuartChat } from "../../model/use-stuart-chat";
import { MaterialPicker } from "../MaterialPicker/material-picker";
import { StuartMessage } from "./stuart-message";

const MAX_INPUT_HEIGHT = 200;
// Close enough to the end that new text should keep the reply in view
const NEAR_BOTTOM_PX = 160;

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// The chat page: Stuart sits on the edge of the message box the whole time and types while he answers
export const StuartChat: FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const chat = useStuartChat();
  const { materialsData, materialsIsPending, materialsError, refetchMaterials } =
    useMaterialAll();
  const mascot = useStuartMascot({ mode: "chat", busy: chat.busy });

  const [text, setText] = useState("");
  const [chosenMaterialId, setMaterialId] = useState<string | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  // A material deleted in another tab stops being the topic instead of failing every message
  const materialId = materialsData?.some((m) => m.id === chosenMaterialId)
    ? chosenMaterialId
    : null;

  const lock = chat.lock;
  const outOfTurns = chat.turnsLeft === 0;
  const blocked = !!lock || !chat.available || outOfTurns;

  // Turned away when the conversation is closed for breaking the rules
  const closed = lock?.reason === "closed";
  const { close } = mascot;
  useEffect(() => {
    if (closed) close();
  }, [closed, close]);

  // "At the end" means the last message reaches the message box, not the page's end: the footer is below
  useEffect(() => {
    const onScroll = () => {
      const end = bottom.current?.getBoundingClientRect().top ?? 0;
      const boxTop =
        composer.current?.getBoundingClientRect().top ?? window.innerHeight;
      nearBottom.current = end - boxTop <= NEAR_BOTTOM_PX;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A reply stays in view while it streams, unless the user scrolled up to read. The margin keeps it above the
  // sticky message box instead of under it
  useLayoutEffect(() => {
    const end = bottom.current;
    // Nothing to follow yet: an empty chat must not scroll the page past the bar
    if (!end || !nearBottom.current || chat.items.length === 0) return;
    end.style.scrollMarginBottom = `${composer.current?.offsetHeight ?? 0}px`;
    end.scrollIntoView({ block: "end" });
  }, [chat.items]);

  const resize = () => {
    const element = input.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  };

  const submit = (message: string) => {
    if (!message.trim() || chat.busy || blocked) return;
    nearBottom.current = true;
    mascot.nudge();
    chat.send(message, materialId);
    setText("");
    requestAnimationFrame(resize);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(text);
  };

  // Enter sends on a keyboard; on a phone it stays a new line and the button sends
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    submit(text);
  };

  const until = (iso: string) => {
    const when = new Date(iso);
    return sameDay(when, new Date())
      ? formatDateTime(when, language, { hour: "2-digit", minute: "2-digit" })
      : formatDateTime(when, language, {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const remaining = chat.maxInputChars - text.length;
  // With a material chosen the first questions are about it
  const suggestions = t(
    materialId ? "stuart.chat.materialSuggestions" : "stuart.chat.suggestions",
    { returnObjects: true },
  ) as string[];
  const placeholder = t(
    materialId ? "stuart.chat.placeholderMaterial" : "stuart.chat.placeholder",
  );

  // Back to typing after a pick, where a keyboard is at hand; on a phone it would cover the chat
  const focusInput = () => {
    if (!window.matchMedia("(pointer: coarse)").matches) input.current?.focus();
  };

  return (
    // Clips the full-width band to the page (a classic scrollbar would push 100vw past it); clip keeps sticky working
    <div className="w-full overflow-x-clip">
      <div className="mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-3xl flex-col px-4">
        <header className="flex items-center justify-between gap-3 pb-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {t("stuart.name")}
          </h1>
          {(chat.items.length > 0 || chat.opener || closed) && (
            <Button
              variant="outline"
              size="sm"
              onClick={chat.reset}
              disabled={!!lock && !closed}
            >
              <LuPlus aria-hidden />
              {t("stuart.chat.newChat")}
            </Button>
          )}
        </header>

        <div
          role="log"
          aria-label={t("stuart.name")}
          aria-busy={chat.busy}
          className="flex flex-1 flex-col gap-5 py-4"
        >
          {chat.items.length === 0 && !chat.opener && !lock && (
            <div className="my-auto flex flex-col items-start gap-4 py-6">
              <p className="max-w-xl text-lg leading-relaxed text-pretty text-neutral-700 dark:text-neutral-300">
                {t("stuart.chat.intro")}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={blocked || chat.loading}
                    onClick={() => submit(suggestion)}
                    className="rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 max-sm:min-h-11"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chat.opener && (
            <StuartMessage
              item={{
                id: -1,
                role: "stuart",
                text: invitationText(t, chat.opener),
                streaming: false,
                cards: [],
              }}
              materialId={materialId}
              onRetry={submit}
            />
          )}

          {chat.items.map((item) => (
            <StuartMessage
              key={item.id}
              item={item}
              materialId={materialId}
              onRetry={submit}
            />
          ))}
          <div ref={bottom} />
        </div>

        <div
          ref={composer}
          className="sticky bottom-0 z-10 pt-8 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          {/* Messages scrolling under the box fade into a soft band across the whole width */}
          <div
            aria-hidden
            className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 bg-neutral-50/75 backdrop-blur-md mask-[linear-gradient(to_top,black_70%,transparent)] dark:bg-neutral-950/75"
          />
          {!lock &&
            chat.turnsLeft !== null &&
            chat.turnsLeft > 0 &&
            chat.turnsLeft <= 5 && (
              <p className="mb-2 text-center text-xs text-neutral-500">
                {t("stuart.chat.turnsLeft", { count: chat.turnsLeft })}
              </p>
            )}

          <div className="relative">
            {/* Perched on the box's edge; a decoration, the page already says who this is */}
            <span
              className="absolute bottom-full left-4 z-10 -mb-1.5 flex"
              onPointerEnter={mascot.hover.onPointerEnter}
              onPointerLeave={mascot.hover.onPointerLeave}
            >
              <StuartSprite play={mascot.play} onEnd={mascot.onEnd} />
            </span>

            {lock || !chat.available || outOfTurns ? (
              <div className="flex flex-col items-start gap-3 rounded-3xl border border-neutral-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900">
                <p className="flex items-start gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                  <LuLock aria-hidden className="mt-0.5 shrink-0" />
                  <span>
                    {!chat.available ? (
                      t("stuart.chat.notices.unavailable")
                    ) : outOfTurns && !lock ? (
                      t("stuart.chat.notices.turns")
                    ) : lock?.reason === "blocked" ? (
                      t("stuart.chat.notices.blocked", {
                        time: until(lock.until),
                      })
                    ) : (
                      <>
                        {closed && `${t("stuart.chat.notices.closed")} `}
                        {t("stuart.chat.notices.cooldown", {
                          time: until(lock!.until),
                        })}
                      </>
                    )}
                  </span>
                </p>
                {outOfTurns && !lock && (
                  <Button size="sm" onClick={chat.reset}>
                    <LuPlus aria-hidden />
                    {t("stuart.chat.newChat")}
                  </Button>
                )}
              </div>
            ) : (
              <form
                onSubmit={onSubmit}
                className="flex flex-col rounded-3xl border border-neutral-200 bg-white shadow-sm transition focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:focus-within:border-neutral-600"
              >
                <textarea
                  ref={input}
                  value={text}
                  rows={1}
                  maxLength={chat.maxInputChars}
                  aria-label={placeholder}
                  placeholder={placeholder}
                  onChange={(event) => {
                    setText(event.target.value);
                    mascot.nudge();
                    resize();
                  }}
                  onKeyDown={onKeyDown}
                  className="max-h-[200px] w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-base leading-relaxed outline-none placeholder:text-neutral-400"
                />
                <div className="flex items-center gap-2 px-2.5 pb-2.5">
                  <div className="flex min-w-0 max-w-full sm:max-w-sm">
                    <MaterialPicker
                      materials={materialsData}
                      isPending={materialsIsPending}
                      isError={!!materialsError}
                      onRetry={() => void refetchMaterials()}
                      value={materialId}
                      onChange={(id) => {
                        setMaterialId(id);
                        if (id) mascot.nudge();
                      }}
                      onPicked={focusInput}
                    />
                  </div>
                  <span className="ml-auto" />
                  {remaining <= chat.maxInputChars * 0.2 && (
                    <span
                      aria-live="polite"
                      className={cn(
                        "text-xs tabular-nums",
                        remaining <= 50 ? "text-amber-600" : "text-neutral-400",
                      )}
                    >
                      {remaining}
                    </span>
                  )}
                  {chat.busy ? (
                    <Button
                      type="button"
                      size="icon"
                      onClick={chat.stop}
                      aria-label={t("stuart.chat.stop")}
                      className="rounded-full"
                    >
                      <LuSquare aria-hidden className="fill-current" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!text.trim() || chat.loading}
                      aria-label={t("stuart.chat.send")}
                      className="rounded-full"
                    >
                      <LuArrowUp aria-hidden />
                    </Button>
                  )}
                </div>
              </form>
            )}
          </div>

          <p className="mt-2 text-center text-xs text-pretty text-neutral-500 dark:text-neutral-400">
            {chat.paidWithCredits && `${t("stuart.chat.paidWithCredits")} `}
            {t("stuart.chat.privacy")}{" "}
            <Link
              href="/privacy#ai"
              className="underline underline-offset-2 hover:no-underline"
            >
              {t("stuart.chat.privacyLink")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

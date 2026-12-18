"use client";

import { FC } from "react";
import Link from "next/link";
import { LuCircleAlert, LuRotateCcw, LuTriangleAlert } from "react-icons/lu";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { SafeMarkdown } from "@/shared/ui/SafeMarkdown";
import { StuartWordCard } from "@/features/stuart/add-word";
import { ChatItem, StuartNoticeCode } from "../../model/use-stuart-chat";

// Notices Stuart says in his own voice sit in his bubble; the rest are the app's lines between messages
const NoticeText: FC<{ code: StuartNoticeCode }> = ({ code }) => {
  const { t } = useTranslation();
  return (
    <>
      {t(`stuart.chat.notices.${code}`)}
      {code === "quota" && (
        <>
          {" "}
          <Link
            href="/limits#plans"
            className="font-medium underline underline-offset-2 hover:no-underline"
          >
            {t("stuart.chat.notices.quotaLink")}
          </Link>
        </>
      )}
    </>
  );
};

interface StuartMessageProps {
  item: ChatItem;
  materialId: string | null;
  onRetry: (text: string) => void;
}

export const StuartMessage: FC<StuartMessageProps> = ({
  item,
  materialId,
  onRetry,
}) => {
  const { t } = useTranslation();

  if (item.role === "user")
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg bg-neutral-900 px-4 py-2.5 text-white dark:bg-neutral-100 dark:text-neutral-900">
          <span className="sr-only">{t("stuart.chat.you")}: </span>
          {item.text}
        </p>
      </div>
    );

  if (item.role === "notice")
    return (
      <p className="mx-auto max-w-md text-center text-sm text-pretty text-neutral-500 dark:text-neutral-400">
        <NoticeText code={item.code} />
      </p>
    );

  const empty = !item.text && !item.notice && item.cards.length === 0;

  return (
    <div className="flex max-w-[92%] flex-col items-start gap-2">
      <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
        {t("stuart.name")}
      </span>

      {item.streaming && empty ? (
        <p className="flex items-center gap-1.5 rounded-3xl rounded-tl-lg bg-white px-4 py-3 shadow-xs dark:bg-neutral-900">
          <span className="sr-only">{t("stuart.chat.writing")}</span>
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              aria-hidden
              style={{ animationDelay: `${dot * 160}ms` }}
              className="size-1.5 rounded-full bg-neutral-400 motion-safe:animate-bounce"
            />
          ))}
        </p>
      ) : (
        (item.text || item.notice) && (
          <div className="flex flex-col gap-2 rounded-3xl rounded-tl-lg bg-white px-4 py-3 leading-relaxed shadow-xs dark:bg-neutral-900">
            {item.text && <SafeMarkdown text={item.text} />}
            {item.notice && (
              <p
                className={cn(
                  "flex items-start gap-2 text-sm",
                  item.text &&
                    "border-t border-neutral-100 pt-2 dark:border-neutral-800",
                  "text-neutral-600 dark:text-neutral-300",
                )}
              >
                <LuCircleAlert aria-hidden className="mt-0.5 shrink-0" />
                <span>
                  <NoticeText code={item.notice} />
                </span>
              </p>
            )}
          </div>
        )
      )}

      {item.cards.map((card) => (
        <StuartWordCard
          key={card.proposalId}
          materialId={materialId}
          {...card}
        />
      ))}

      {item.warning && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <LuTriangleAlert aria-hidden className="mt-0.5 shrink-0" />
          {t("stuart.chat.notices.warning")}
        </p>
      )}

      {item.retry && (
        <button
          type="button"
          onClick={() => onRetry(item.retry!)}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 max-sm:min-h-11"
        >
          <LuRotateCcw aria-hidden />
          {t("stuart.chat.retry")}
        </button>
      )}
    </div>
  );
};

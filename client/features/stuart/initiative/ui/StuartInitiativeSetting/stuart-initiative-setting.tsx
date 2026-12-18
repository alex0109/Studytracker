"use client";

import { FC, useId } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getStuartState,
  IStuartState,
  saveStuartSettings,
  stuartKeys,
} from "@/entities/stuart";
import { useSession } from "@/shared/context";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";

// The switch for Stuart's invitations to study. Shown on, until the server says otherwise
export const StuartInitiativeSetting: FC<{ className?: string }> = ({
  className,
}) => {
  const { t } = useTranslation();
  const { token } = useSession();
  const queryClient = useQueryClient();
  const labelId = useId();
  const hintId = useId();

  const state = useQuery({
    queryKey: stuartKeys.state,
    queryFn: () => getStuartState(token),
    enabled: !!token,
  });
  const save = useMutation({
    mutationFn: (initiatives: boolean) =>
      saveStuartSettings(token, { initiatives }),
    onMutate: (initiatives) => {
      const previous = queryClient.getQueryData<IStuartState>(stuartKeys.state);
      if (previous)
        queryClient.setQueryData(stuartKeys.state, {
          ...previous,
          initiatives,
        });
      return previous;
    },
    onError: (_error, _value, previous) => {
      if (previous) queryClient.setQueryData(stuartKeys.state, previous);
    },
  });

  const on = state.data?.initiatives ?? true;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span id={labelId} className="text-sm font-medium">
            {t("stuart.settings.initiatives")}
          </span>
          <span
            id={hintId}
            className="text-xs text-neutral-500 dark:text-neutral-400"
          >
            {t("stuart.settings.initiativesHint")}
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={labelId}
          aria-describedby={hintId}
          disabled={state.isPending || save.isPending}
          onClick={() => save.mutate(!on)}
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:opacity-50",
            on ? "bg-emerald-600" : "bg-neutral-300 dark:bg-neutral-700",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
              on && "translate-x-5",
            )}
          />
        </button>
      </div>
      {save.isError && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {t("stuart.settings.failed")}
        </p>
      )}
    </div>
  );
};

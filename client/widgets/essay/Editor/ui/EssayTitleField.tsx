"use client";

import { FC, useEffect, useState } from "react";
import { SaveStatus, TitleInput } from "@/shared/ui";
import { useDebounce } from "@/shared/hooks";
import { useTranslation } from "@/shared/i18n";
import { useEssayUpdate } from "../model/useEssayUpdate";

// The essay's title, edited in place and saved shortly after typing stops
export const EssayTitleField: FC<{ essayId: string; title: string }> = ({ essayId, title }) => {
  const { t } = useTranslation();
  const [value, setValue] = useState(title);
  const debounced = useDebounce(value, 1200);
  const { updateEssay, updateEssayIsPending, updateEssayIsError } = useEssayUpdate(essayId);

  useEffect(() => {
    if (debounced.trim() && debounced.trim() !== title) updateEssay({ title: debounced.trim() });
    // Saves only what the user typed, not a new title from the server
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="flex items-start gap-2">
      <TitleInput
        value={value}
        onChange={setValue}
        maxLength={200}
        ariaLabel={t("essays.fields.title")}
        className="text-2xl font-semibold sm:text-3xl"
      />
      <SaveStatus isPending={updateEssayIsPending} isError={updateEssayIsError} className="mt-3" />
    </div>
  );
};

import type { TFunction } from "i18next";
import type { IStuartInitiative } from "@/entities/stuart";

// The first line is ours, never the model's: a template filled with the counts the server sent
export const invitationText = (t: TFunction, initiative: IStuartInitiative) => {
  if (initiative.opener !== "due" || initiative.due <= 0)
    return t("stuart.initiative.hello");
  return initiative.material
    ? t("stuart.initiative.dueIn", {
        count: initiative.due,
        material: initiative.material,
      })
    : t("stuart.initiative.due", { count: initiative.due });
};

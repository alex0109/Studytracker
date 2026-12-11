"use client";

import { FC, ReactNode, useState } from "react";
import { LuFilePlus, LuLink, LuPencil, LuPlus, LuSparkles } from "react-icons/lu";
import { Modal, ModalFooter, Spinner, useAiWait } from "@/shared/ui";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { ICreatedMaterial } from "@/entities/material";
import { useMaterialImport } from "../../hooks/useMaterialImport";
import { GenerateMaterial } from "./generate-material";
import { ImportFromUrl } from "./import-from-url";
import { ManualMaterialForm } from "./manual-material-form";
import { MaterialWay, MaterialWayChoice } from "./material-way-choice";

type Step = "choose" | MaterialWay;

const HEADS = {
  choose: { icon: LuFilePlus, title: "materials.addTitle", text: "materials.addText" },
  manual: { icon: LuPencil, title: "materials.ways.manual.title", text: undefined },
  ai: { icon: LuSparkles, title: "materials.ways.ai.title", text: undefined },
  link: { icon: LuLink, title: "materials.ways.link.title", text: undefined },
} as const;

interface AddMaterialModalProps {
  // Opens the new material where its kind starts: its text, first note, dictionary or questions
  onCreated?: (created: ICreatedMaterial) => void;
  // "icon": a small square plus for a header, "full": a wide button with text
  variant?: "full" | "icon";
  // A button of the caller's own, like the large one of the empty materials page; replaces the variant
  trigger?: (open: () => void) => ReactNode;
}

// First the way (empty, written by the AI, from a link), then that way's own step
export const AddMaterialModal: FC<AddMaterialModalProps> = ({ onCreated, variant = "full", trigger }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choose");
  const wait = useAiWait();

  const created = (material: ICreatedMaterial) => {
    setOpen(false);
    onCreated?.(material);
  };

  const { importMaterial, importMaterialIsPending } = useMaterialImport((materialId) => created({ materialId }));

  const show = () => {
    setStep("choose");
    setOpen(true);
  };
  // Not while the AI writes or a page is imported: the answer would have nowhere to go
  const close = () => !wait.waiting && !importMaterialIsPending && setOpen(false);
  const back = () => setStep("choose");

  const head = HEADS[step];
  const Icon = head.icon;

  return (
    <>
      {trigger ? (
        trigger(show)
      ) : variant === "icon" ? (
        <Button
          onClick={show}
          size="icon"
          aria-label={t("materials.add")}
          title={t("materials.add")}
          className="size-9 shrink-0 rounded-xl"
        >
          <LuPlus />
        </Button>
      ) : (
        <Button onClick={show} className="w-full flex justify-between items-center">
          <p>{t("materials.add")}</p>
          <LuPlus />
        </Button>
      )}

      <Modal
        open={open}
        onClose={close}
        size="md"
        tone={step === "ai" ? "ai" : "neutral"}
        icon={<Icon />}
        title={t(head.title)}
        description={head.text && t(head.text)}
        footer={
          step === "choose" && (
            <Button size="lg" variant="outline" onClick={close}>
              {t("common.cancel")}
            </Button>
          )
        }
      >
        {step === "choose" && <MaterialWayChoice onPick={setStep} />}

        {step === "manual" && <ManualMaterialForm id="add-material-manual" onBack={back} onCreated={created} />}

        {step === "ai" && <GenerateMaterial id="add-material-ai" wait={wait} onBack={back} onCreated={created} />}

        {step === "link" && (
          <>
            <ImportFromUrl
              id="add-material-link"
              importMaterial={importMaterial}
              importMaterialIsPending={importMaterialIsPending}
            />
            <ModalFooter>
              <Button size="lg" variant="outline" onClick={back} disabled={importMaterialIsPending}>
                {t("common.back")}
              </Button>
              <Button size="lg" type="submit" form="add-material-link" disabled={importMaterialIsPending}>
                {importMaterialIsPending && <Spinner />}
                {importMaterialIsPending ? t("materials.import.pending") : t("materials.import.submit")}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </>
  );
};

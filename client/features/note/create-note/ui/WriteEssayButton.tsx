"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { LuArrowRight, LuFeather } from "react-icons/lu";
import { Button } from "@/shared/radix-ui";
import { Field, FieldInput, FieldSelect, Modal, Spinner } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { useMaterialAll } from "@/entities/material";
import { NoteTypeEnum } from "@/entities/note";
import { useNoteCreate } from "../hooks/useNoteCreate";

interface EssayForm {
  materialId: string;
  title: string;
}

// A way to start writing from anywhere: pick the material the essay belongs to, name it, and it opens
export const WriteEssayButton: FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { materialsData, materialsIsPending } = useMaterialAll();
  // The material worked on last is the likeliest home for the essay
  const materials = [...(materialsData ?? [])].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  const [materialId, setMaterialId] = useState<string>();
  const { createNote, createNoteIsPending } = useNoteCreate(materialId ?? "");

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EssayForm>({ defaultValues: { materialId: "", title: "" } });

  const openModal = () => {
    reset({ materialId: materials[0]?.id ?? "", title: "" });
    setMaterialId(materials[0]?.id);
    setOpen(true);
  };

  const onSubmit = (values: EssayForm) => {
    createNote(
      { title: values.title.trim(), type: NoteTypeEnum.essay },
      {
        onSuccess: (note) => {
          setOpen(false);
          router.push(`/materials?material=${values.materialId}&note=${note.id}`);
        },
      },
    );
  };

  return (
    <>
      <Button
        size="lg"
        variant="outline"
        onClick={openModal}
        disabled={materialsIsPending}
        className={cn(
          "border-orange-300 bg-white text-orange-800 hover:bg-orange-50 hover:text-orange-900 dark:border-orange-800 dark:bg-neutral-950 dark:text-orange-300 dark:hover:bg-orange-950",
          className,
        )}
      >
        <LuFeather aria-hidden /> {t("today.essay.button")}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        tone="warning"
        icon={<LuFeather />}
        title={t("today.essay.title")}
        description={materials.length > 0 ? t("today.essay.text") : undefined}
        footer={
          materials.length > 0 ? (
            <>
              <Button size="lg" variant="outline" onClick={() => setOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button size="lg" type="submit" form="write-essay" disabled={createNoteIsPending}>
                {createNoteIsPending && <Spinner />}
                {t("today.essay.start")}
              </Button>
            </>
          ) : undefined
        }
      >
        {materials.length === 0 ? (
          // An essay lives in a material: without one there is nowhere to put it yet
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{t("today.essay.noMaterials")}</p>
            <Button asChild size="lg">
              <Link href="/materials">
                {t("nav.materials")} <LuArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        ) : (
          <form id="write-essay" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <Field label={t("today.essay.material")} required error={errors.materialId?.message}>
              <Controller
                control={control}
                name="materialId"
                rules={{ required: t("common.required") }}
                render={({ field }) => (
                  <FieldSelect
                    value={field.value || undefined}
                    onValueChange={(value) => {
                      field.onChange(value);
                      setMaterialId(value);
                    }}
                    invalid={!!errors.materialId}
                    options={materials.map((material) => ({ value: material.id, label: material.title }))}
                  />
                )}
              />
            </Field>
            <Field label={t("materials.titleLabel")} required error={errors.title?.message}>
              <FieldInput
                autoFocus
                maxLength={70}
                placeholder={t("materials.create.kinds.essay.placeholder")}
                aria-invalid={!!errors.title}
                {...register("title", {
                  required: t("common.required"),
                  validate: (value) => value.trim().length > 0 || t("common.required"),
                })}
              />
            </Field>
          </form>
        )}
      </Modal>
    </>
  );
};

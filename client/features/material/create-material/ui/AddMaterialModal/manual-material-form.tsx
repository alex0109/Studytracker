"use client";

import { FC, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Field, FieldInput, FieldSelect, InfoTooltip, ModalFooter, Spinner } from "@/shared/ui";
import { Button } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import {
  ICreatedMaterial,
  IMaterialCreate,
  MATERIAL_STATUSES,
  MATERIAL_TYPES,
  MaterialTemplateEnum,
  useMaterialTypes,
} from "@/entities/material";
import { useMaterialCreate } from "../../hooks/useMaterialCreate";

interface ManualMaterialFormProps {
  // The dialog's footer submits it through form={id}
  id: string;
  onBack: () => void;
  onCreated: (created: ICreatedMaterial) => void;
}

// An empty material: a name, a kind and a status. The kind decides what it starts with
export const ManualMaterialForm: FC<ManualMaterialFormProps> = ({ id, onBack, onCreated }) => {
  const { t, i18n } = useTranslation();
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
  } = useForm<IMaterialCreate>({
    defaultValues: { title: "", type: MATERIAL_TYPES[0] as IMaterialCreate["type"], status: MATERIAL_STATUSES[0] as IMaterialCreate["status"] },
  });

  const { createMaterial, createMaterialIsPending } = useMaterialCreate();
  const { typeInfo } = useMaterialTypes();
  const type = useWatch({ control, name: "type" });
  const template = typeInfo(type)?.template;
  // One id for every retry of this "create": a lost answer can't make a second material
  const [requestId] = useState(() => crypto.randomUUID());

  const onFormSubmit = (values: IMaterialCreate) => {
    // A spinner until it is saved, so the click shows and can't repeat
    createMaterial(
      { ...values, requestId, locale: i18n.language },
      {
        onSuccess: (created) =>
          onCreated({
            materialId: created.id,
            firstScreen: created.firstScreen,
            noteId: created.startNoteId,
            dictionaryId: created.startDictionaryId,
          }),
      },
    );
  };

  return (
    <form id={id} onSubmit={handleSubmit(onFormSubmit)} className="flex flex-col gap-4 pb-1" noValidate>
      <Field label={t("materials.titleLabel")} required error={errors.title?.message}>
        <FieldInput
          autoFocus
          placeholder={t("materials.titleExample")}
          aria-invalid={!!errors.title}
          {...register("title", {
            required: t("common.required"),
            validate: (value) => value.trim().length > 0 || t("common.required"),
          })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("materials.typeLabel")} className="order-1">
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <FieldSelect
                value={field.value}
                onValueChange={field.onChange}
                options={MATERIAL_TYPES.map((type) => ({ value: type, label: t(`materials.types.${type}`) }))}
              />
            )}
          />
        </Field>
        <Field label={t("materials.statusLabel")} className="order-3 sm:order-2">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <FieldSelect
                value={field.value}
                onValueChange={field.onChange}
                options={MATERIAL_STATUSES.map((status) => ({
                  value: status,
                  label: t(`materials.statuses.${status}`),
                }))}
              />
            )}
          />
        </Field>
        {/* What this kind is for and what it starts with: under the type on a phone, across both on wider screens */}
        <p className="order-2 -mt-2 flex items-start gap-1 sm:order-3 sm:col-span-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            {t(`materials.typeInfo.${type}`)}
            {template && template !== MaterialTemplateEnum.None && <> {t(`materials.template.${template}`)}</>}
          </span>
          <InfoTooltip label={t(`materials.types.${type}`)} text={t(`materials.typeDetails.${type}`)} className="-my-2 shrink-0" />
        </p>
      </div>

      <ModalFooter>
        <Button size="lg" variant="outline" type="button" onClick={onBack} disabled={createMaterialIsPending}>
          {t("common.back")}
        </Button>
        <Button size="lg" type="submit" form={id} disabled={createMaterialIsPending}>
          {createMaterialIsPending && <Spinner />}
          {t("common.create")}
        </Button>
      </ModalFooter>
    </form>
  );
};

"use client";

import { useMaterialAll } from "./useMaterialAll";

export interface IMaterialLock {
  // The library copy follows the library: what came from there is read-only
  isLocked: boolean;
  // Its library material was removed: it keeps what it has, no more updates
  sourceRemoved: boolean;
}

const UNLOCKED: IMaterialLock = { isLocked: false, sourceRemoved: false };

// Read from the material list every page of the materials section already has
export const useMaterialLock = (materialId: string | undefined): IMaterialLock => {
  const { materialsData } = useMaterialAll();
  const material = materialId ? materialsData?.find((item) => item.id === materialId) : undefined;

  return material ? { isLocked: !!material.isLocked, sourceRemoved: !!material.sourceRemoved } : UNLOCKED;
};

// A row from the library in a locked copy can't be changed; the learner's own rows and other materials can
export const isReadOnlyRow = (lock: Pick<IMaterialLock, "isLocked">, row: { isSynced?: boolean } | undefined) =>
  lock.isLocked && !!row?.isSynced;

// The learner's own row in a locked copy, marked so it is told apart from the library's
export const isOwnRow = (lock: Pick<IMaterialLock, "isLocked">, row: { isSynced?: boolean } | undefined) =>
  lock.isLocked && !!row && !row.isSynced;

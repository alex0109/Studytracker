"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { IMaterialResponse } from "../model";
import { getAllMaterials } from "../api/getAllMaterials";
import { materialKeys } from "../lib";

export const useMaterialAll = () => {
  const { token, user } = useSession();

  const materials = useQuery<IMaterialResponse[]>({
    queryKey: materialKeys.list(),
    queryFn: () => getAllMaterials(token),
    enabled: !!token,
  });

  useEffect(() => {
    if (materials.error) {
      logExceptionError(materials.error, {
        section: "materials",
        userID: user?.id,
      });
    }
  }, [materials.error, user?.id]);

  return {
    materialsData: materials.data,
    materialsIsPending: materials.isPending,
    materialsError: materials.error,
    refetchMaterials: materials.refetch,
  };
};

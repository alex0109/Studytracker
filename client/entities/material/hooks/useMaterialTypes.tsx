"use client";

import { useQuery } from "@tanstack/react-query";
import { getMaterialTypes } from "../api";
import { useSession } from "@/shared/context";
import { IMaterialTypeInfo, MaterialTypeEnum } from "../model";
import { materialKeys } from "../lib";

// What each kind starts with; until it is loaded nothing is promised
export const useMaterialTypes = () => {
  const { token } = useSession();

  const types = useQuery<IMaterialTypeInfo[], Error>({
    queryKey: materialKeys.types(),
    queryFn: () => getMaterialTypes(token),
    enabled: !!token,
    staleTime: Infinity,
  });

  return {
    typeInfo: (type: MaterialTypeEnum) => types.data?.find((item) => item.type === type),
  };
};

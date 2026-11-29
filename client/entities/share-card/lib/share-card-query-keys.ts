import type { IShareCardCreate } from "../model";

export const shareCardKeys = {
  all: ["shareCards"] as const,

  list: () => [...shareCardKeys.all, "list"] as const,

  preview: (card: IShareCardCreate) => [...shareCardKeys.all, "preview", card] as const,
};

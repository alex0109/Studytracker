import { IDictionaryEntryResponse } from "./dictionary-entry-response.type";

export interface IDictionaryResponse {
  id: string;
  materialId: string;
  title: string;
  description?: string;
  // A language code; null follows the profile's study language
  language?: string | null;
  // Came from the library material the copy follows; can't be changed while the copy is locked
  isSynced?: boolean;
  entries?: IDictionaryEntryResponse[];
  createdAt: Date;
  updatedAt: Date;
}

import axios from "axios";
import { IDictionaryResponse } from "../model";

// A language code, or null to follow the profile's study language
export const setDictionaryLanguage = async (
  token: string | undefined,
  dictionaryId: string,
  language: string | null,
): Promise<IDictionaryResponse> =>
  (
    await axios.put(`${process.env.NEXT_PUBLIC_API_HTTP}/dictionaries/${dictionaryId}/language`, { language }, {
      headers: { Authorization: `Bearer ${token}` },
    })
  ).data;

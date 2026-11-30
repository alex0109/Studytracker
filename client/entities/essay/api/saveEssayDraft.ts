import axios from "axios";
import { EssayDraftSaveResult, IEssayDraftConflict, IEssayDraftSaved } from "../model";

// A save with an old version comes back as a conflict with the server's copy, not as an error
export const saveEssayDraft = async (
  token: string | undefined,
  essayId: string,
  draftId: string,
  text: string,
  version: number,
): Promise<EssayDraftSaveResult> => {
  try {
    const res = await axios.put<IEssayDraftSaved>(
      `${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}/drafts/${draftId}`,
      { text, version },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return { saved: res.data };
  } catch (error) {
    const data = axios.isAxiosError(error) ? error.response?.data : undefined;
    if (axios.isAxiosError(error) && error.response?.status === 409 && typeof data?.version === "number") {
      return { conflict: data as IEssayDraftConflict };
    }
    if (axios.isAxiosError(error) && error.response?.status === 409 && data?.code === "exam_time_up") {
      return { locked: true };
    }
    throw error;
  }
};

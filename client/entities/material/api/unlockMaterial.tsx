import axios from "axios";
import { IMaterialResponse } from "../model";

// Makes a locked library copy the user's own; can't be undone, so the request says it was confirmed
export const unlockMaterial = async (token: string | undefined, id: string): Promise<IMaterialResponse> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/materials/${id}/unlock`,
    { confirm: true },
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return res.data;
};

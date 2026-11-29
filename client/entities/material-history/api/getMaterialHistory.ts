import axios from "axios";
import { IMaterialHistory } from "../model";

// A year of days by default, the server's choice
export const getMaterialHistory = async (token: string | undefined, materialId: string): Promise<IMaterialHistory> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/materials/${materialId}/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

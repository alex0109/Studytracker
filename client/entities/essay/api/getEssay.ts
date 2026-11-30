import axios from "axios";
import { IEssay } from "../model";

export const getEssay = async (token: string | undefined, essayId: string): Promise<IEssay> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

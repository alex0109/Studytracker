import axios from "axios";
import { IEssay, IEssayUpdate } from "../model";

export const updateEssay = async (token: string | undefined, essayId: string, body: IEssayUpdate): Promise<IEssay> => {
  const res = await axios.patch(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}`, body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

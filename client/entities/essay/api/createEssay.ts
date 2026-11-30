import axios from "axios";
import { IEssay, IEssayCreate } from "../model";

export const createEssay = async (token: string | undefined, body: IEssayCreate): Promise<IEssay> => {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/essays`, body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

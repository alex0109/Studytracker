import axios from "axios";
import { IEssayFilters, IEssayListItem } from "../model";

export const getEssays = async (token: string | undefined, filters: IEssayFilters): Promise<IEssayListItem[]> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/essays`, {
    headers: { Authorization: `Bearer ${token}` },
    params: filters,
  });

  return res.data;
};

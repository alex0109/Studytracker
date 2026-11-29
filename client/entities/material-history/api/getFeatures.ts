import axios from "axios";
import { IFeatures } from "../model";

export const getFeatures = async (token: string | undefined): Promise<IFeatures> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/features`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

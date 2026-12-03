import axios from "axios";
import { IMaterialTypeInfo } from "../model";

export const getMaterialTypes = async (token: string | undefined): Promise<IMaterialTypeInfo[]> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/material-types`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

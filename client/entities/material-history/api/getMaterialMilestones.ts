import axios from "axios";
import { IMaterialMilestones } from "../model";

// The server evaluates the material first, so what a session just reached is already there
export const getMaterialMilestones = async (
  token: string | undefined,
  materialId: string,
  since?: string,
): Promise<IMaterialMilestones> => {
  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/materials/${materialId}/milestones`, {
    headers: { Authorization: `Bearer ${token}` },
    params: since ? { since } : undefined,
  });

  return res.data;
};

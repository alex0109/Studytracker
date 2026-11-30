import axios from "axios";

export const deleteEssay = async (token: string | undefined, essayId: string): Promise<void> => {
  await axios.delete(`${process.env.NEXT_PUBLIC_API_HTTP}/essays/${essayId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

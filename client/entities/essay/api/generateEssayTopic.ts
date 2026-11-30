import axios from "axios";
import { IEssayTopic, IEssayTopicGenerate } from "../model";

// Counts against the "essay topics" AI quota
export const generateEssayTopic = async (token: string | undefined, body: IEssayTopicGenerate): Promise<IEssayTopic> => {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/ai/essay-topics`, body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

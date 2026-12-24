import axios from "axios";
import { ISentenceTask, SentenceTaskType } from "../model";

interface TaskQuery {
  type: SentenceTaskType;
  language?: string | null;
  ruleCode?: string | null;
}

// Issues one task with no AI. Returns null when none can be given now (no study language, or no words to use)
export const getSentenceTask = async (token: string | undefined, query: TaskQuery): Promise<ISentenceTask | null> => {
  const params = new URLSearchParams({ type: query.type });
  if (query.language) params.set("language", query.language);
  if (query.ruleCode) params.set("ruleCode", query.ruleCode);

  const res = await axios.get(`${process.env.NEXT_PUBLIC_API_HTTP}/sentence-drills/tasks?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  // 204: nothing to issue
  return res.status === 204 ? null : res.data;
};

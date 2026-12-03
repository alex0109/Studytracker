import axios from "axios";

// useExamSettings: the material's exam settings (levels, number of questions, timer) apply to an
// attempt started from the material, not from a note
export const startAttempt = async (
  token: string | undefined,
  assessmentId: string,
  useExamSettings: boolean,
  // A short try of this many random questions, without the exam settings
  questionCount?: number,
): Promise<string> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/attempts/start`,
    { assessmentId, useExamSettings, questionCount },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return res.data;
};

import axios from "axios";
import { ISentenceDrillCard, ISentenceDrillCheck, ISentenceDrillResult } from "../model";

// AI checks the drill: the verdict and the mistakes marked like an essay's. Charged once per attempt id
export const checkSentenceDrill = async (token: string | undefined, body: ISentenceDrillCheck): Promise<ISentenceDrillResult> => {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_API_HTTP}/sentence-drills/checks`, body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

// A correction as a card in the language's "From my essays" material; asking twice gives the same card
export const makeSentenceDrillCard = async (
  token: string | undefined,
  attemptId: string,
  index: number,
): Promise<ISentenceDrillCard> => {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_HTTP}/sentence-drills/checks/${attemptId}/corrections/${index}/card`,
    null,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return res.data;
};

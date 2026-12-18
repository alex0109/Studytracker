import axios, { AxiosAdapter, AxiosError } from "axios";
import {
  IStuartConversation,
  IStuartInitiative,
  IStuartState,
  StuartReplyEvent,
} from "../model/chat.types";
import { createSseReader } from "../lib/sse";

const API = process.env.NEXT_PUBLIC_API_HTTP;

export const stuartKeys = {
  state: ["stuart", "state"] as const,
};
const auth = (token: string | undefined) => ({
  Authorization: `Bearer ${token}`,
});

export const getStuartState = async (
  token: string | undefined,
): Promise<IStuartState> =>
  (await axios.get(`${API}/stuart/state`, { headers: auth(token) })).data;

// `initiative`: opened from Stuart's invitation, so he goes on from it
export const startStuartConversation = async (
  token: string | undefined,
  timeZone: string,
  initiative = false,
): Promise<IStuartConversation> =>
  (
    await axios.post(
      `${API}/stuart/conversations`,
      { timeZone, initiative },
      { headers: auth(token) },
    )
  ).data;

// Today's invitation, or null when Stuart keeps quiet. Asking uses it up for the day
export const claimStuartInitiative = async (
  token: string | undefined,
  timeZone: string,
): Promise<IStuartInitiative | null> => {
  const response = await axios.post(
    `${API}/stuart/initiative`,
    { timeZone },
    { headers: auth(token) },
  );
  return response.status === 204 ? null : response.data;
};

export const answerStuartInitiative = async (
  token: string | undefined,
  accepted: boolean,
) => {
  await axios.post(
    `${API}/stuart/initiative/answer`,
    { accepted },
    { headers: auth(token) },
  );
};

export const saveStuartSettings = async (
  token: string | undefined,
  settings: { initiatives: boolean },
) => {
  await axios.put(`${API}/stuart/settings`, settings, {
    headers: auth(token),
  });
};

// Forgets the conversation on the server at once instead of in 30 minutes
export const endStuartConversation = async (
  token: string | undefined,
  id: string,
) => {
  await axios.delete(`${API}/stuart/conversations/${id}`, {
    headers: auth(token),
  });
};

export interface IStuartWordAdded {
  dictionaryId: string;
  dictionaryTitle: string;
  entryId: string;
  // The word was in the dictionary already
  already: boolean;
}

// A word card the user confirmed. No dictionary id: the material's "Words" dictionary, made when missing
export const addStuartWord = async (
  token: string | undefined,
  conversationId: string,
  proposalId: string,
  body: {
    materialId: string;
    dictionaryId?: string | null;
    word?: string;
    translation?: string;
  },
): Promise<IStuartWordAdded> =>
  (
    await axios.post(
      `${API}/stuart/conversations/${conversationId}/words/${proposalId}`,
      body,
      { headers: auth(token) },
    )
  ).data;

// The reply streams, but a refusal before it is plain JSON. It is read here, so the app-wide handling of
// 401 (renew the token) and 402 (quota: pay with credits or upgrade) sees it and can send the request again
const streamAdapter: AxiosAdapter = async (config) => {
  const response = await axios.getAdapter("fetch")({
    ...config,
    responseType: "stream",
    validateStatus: () => true,
  });
  if (response.status >= 200 && response.status < 300) return response;

  const text = await new Response(response.data as ReadableStream<Uint8Array>)
    .text()
    .catch(() => "");
  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    // Not JSON (a proxy's page): kept as text
  }
  throw new AxiosError(
    `Request failed with status code ${response.status}`,
    response.status >= 500
      ? AxiosError.ERR_BAD_RESPONSE
      : AxiosError.ERR_BAD_REQUEST,
    config,
    response.request,
    { ...response, data },
  );
};

export interface StuartMessage {
  text: string;
  materialId?: string | null;
}

// Sends one message and calls onEvent for every piece of the reply. Resolves when the stream ends;
// true when the request went with consent to pay in credits (the upsell window sent it again)
export const sendStuartMessage = async (
  token: string | undefined,
  conversationId: string,
  message: StuartMessage,
  onEvent: (event: StuartReplyEvent) => void,
  options: { signal?: AbortSignal; useCredits?: boolean } = {},
): Promise<{ paidWithCredits: boolean }> => {
  const response = await axios.post(
    `${API}/stuart/conversations/${conversationId}/messages`,
    message,
    {
      headers: {
        ...auth(token),
        ...(options.useCredits ? { "X-Use-Credits": "true" } : {}),
      },
      adapter: streamAdapter,
      responseType: "stream",
      // A long reply streams for a while; only the server decides when it is too slow
      timeout: 0,
      signal: options.signal,
    },
  );

  const reader = (response.data as ReadableStream<Uint8Array>).getReader();
  const decoder = new TextDecoder();
  const sse = createSseReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      // stream: a letter split between chunks waits for its other half
      sse.push(decoder.decode(value, { stream: true })).forEach(onEvent);
    }
    sse.push(decoder.decode()).forEach(onEvent);
    sse.flush().forEach(onEvent);
  } finally {
    reader.releaseLock();
  }

  return {
    paidWithCredits:
      String(response.config.headers?.get?.("X-Use-Credits") ?? "") === "true",
  };
};

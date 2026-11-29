import axios from "axios";
import type { IPublicShareCard, IShareCard, IShareCardCreate, IShareCardSnapshot } from "../model";

const api = () => process.env.NEXT_PUBLIC_API_HTTP;
const auth = (token: string | undefined) => ({ headers: { Authorization: `Bearer ${token}` } });

export const createShareCard = async (token: string | undefined, card: IShareCardCreate): Promise<IShareCard> =>
  (await axios.post(`${api()}/cards`, card, auth(token))).data;

// The snapshot the card would get now; saves nothing
export const previewShareCard = async (token: string | undefined, card: IShareCardCreate): Promise<IShareCardSnapshot> =>
  (await axios.post(`${api()}/cards/preview`, card, auth(token))).data;

export const getShareCards = async (token: string | undefined): Promise<IShareCard[]> =>
  (await axios.get(`${api()}/cards`, auth(token))).data;

export const revokeShareCard = async (token: string | undefined, id: string): Promise<void> => {
  await axios.delete(`${api()}/cards/${id}`, auth(token));
};

// For the public page and the image, on the server; null when the card is unknown or revoked
export const getPublicShareCard = async (slug: string): Promise<IPublicShareCard | null> => {
  const response = await fetch(`${api()}/cards/public/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Card ${slug}: ${response.status}`);
  return response.json();
};

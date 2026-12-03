import axios from "axios";
import { IGroupCreate, IGroupInvite, IGroupSummary, IGroupUpdate, IStudyGroup, NudgePhraseEnum } from "../model";

const base = () => `${process.env.NEXT_PUBLIC_API_HTTP}/groups`;
const auth = (token: string | undefined) => (token ? { headers: { Authorization: `Bearer ${token}` } } : {});

export const getStudyGroups = async (token: string | undefined): Promise<IGroupSummary[]> =>
  (await axios.get(base(), auth(token))).data;

export const getStudyGroup = async (token: string | undefined, groupId: string): Promise<IStudyGroup> =>
  (await axios.get(`${base()}/${groupId}`, auth(token))).data;

export const createStudyGroup = async (token: string | undefined, body: IGroupCreate): Promise<IStudyGroup> =>
  (await axios.post(base(), body, auth(token))).data;

export const updateStudyGroup = async (token: string | undefined, groupId: string, body: IGroupUpdate): Promise<IStudyGroup> =>
  (await axios.patch(`${base()}/${groupId}`, body, auth(token))).data;

export const regenerateGroupInvite = async (token: string | undefined, groupId: string): Promise<IStudyGroup> =>
  (await axios.post(`${base()}/${groupId}/invite`, {}, auth(token))).data;

export const removeGroupMember = async (token: string | undefined, groupId: string, memberId: string): Promise<IStudyGroup> =>
  (await axios.delete(`${base()}/${groupId}/members/${memberId}`, auth(token))).data;

export const restoreGroupMember = async (token: string | undefined, groupId: string, memberId: string): Promise<IStudyGroup> =>
  (await axios.post(`${base()}/${groupId}/members/${memberId}/restore`, {}, auth(token))).data;

export const leaveStudyGroup = async (token: string | undefined, groupId: string): Promise<void> => {
  await axios.post(`${base()}/${groupId}/leave`, {}, auth(token));
};

export const deleteStudyGroup = async (token: string | undefined, groupId: string): Promise<void> => {
  await axios.delete(`${base()}/${groupId}`, auth(token));
};

// The token goes in the body, so it stays out of access logs; guests may ask too
export const previewGroupInvite = async (inviteToken: string): Promise<IGroupInvite> =>
  (await axios.post(`${base()}/invites/preview`, { token: inviteToken })).data;

export const joinStudyGroup = async (
  token: string | undefined,
  inviteToken: string,
  nickname?: string,
): Promise<IStudyGroup> =>
  (await axios.post(`${base()}/invites/join`, { token: inviteToken, nickname }, auth(token))).data;

export const nudgeGroupMember = async (
  token: string | undefined,
  groupId: string,
  memberId: string,
  phrase: NudgePhraseEnum,
): Promise<IStudyGroup> =>
  (await axios.post(`${base()}/${groupId}/members/${memberId}/nudge`, { phrase }, auth(token))).data;

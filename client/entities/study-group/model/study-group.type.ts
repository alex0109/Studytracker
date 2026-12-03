export enum StreakModeEnum {
  // Everyone keeps their own streak
  Individual = "Individual",
  // The group's streak goes on only when everyone studied that day
  Collective = "Collective",
}

export interface IGroupMember {
  // Not the user's id
  id: string;
  nickname: string | null;
  isOwner: boolean;
  isYou: boolean;
  joinedAt: string;
  // Place in this week's ranking, from 1
  rank: number;
  // In the member's own day
  studiedToday: boolean;
  streak: number;
  weekDays: number;
  weekPoints: number;
  // How much of the material the member knows, 0 to 100; null before they studied it
  progress: number | null;
  // Right on the first try this week, 0 to 100: only ever in one's own row
  accuracy: number | null;
  // The user may send this member a nudge now
  canNudge: boolean;
}

// The only things one member can send another
export enum NudgePhraseEnum {
  NotYet = "NotYet",
  GroupWaits = "GroupWaits",
  FiveMinutes = "FiveMinutes",
}

export interface IGroupCollective {
  streak: number;
  // Members in since the day began, and how many of them studied already
  expectedToday: number;
  activeToday: number;
}

export interface IGroupRemovedMember {
  id: string;
  nickname: string | null;
  removedAt: string;
}

export interface IStudyGroup {
  id: string;
  name: string;
  materialTitle: string;
  isFromLibrary: boolean;
  // What the user studies in this group: their copy, or the owner's own material
  myMaterialId: string | null;
  isOwner: boolean;
  streakMode: StreakModeEnum;
  // A change of mode that starts on the group's next day
  nextStreakMode: StreakModeEnum | null;
  nextStreakModeFrom: string | null;
  timeZone: string;
  maxMembers: number;
  inviteToken: string;
  createdAt: string;
  // The group's day and the Monday its week began
  today: string;
  weekStart: string;
  // The group's streak, in collective mode only
  collective: IGroupCollective | null;
  // Ranked by this week's points
  members: IGroupMember[];
  // The owner's list of removed members; empty for everyone else
  removed: IGroupRemovedMember[];
}

export interface IGroupSummary {
  id: string;
  name: string;
  materialTitle: string;
  myMaterialId: string | null;
  isFromLibrary: boolean;
  memberCount: number;
  isOwner: boolean;
  streakMode: StreakModeEnum;
  studiedToday: boolean;
  myStreak: number;
  myRank: number;
  collective: IGroupCollective | null;
}

// What the invite page shows before joining
export interface IGroupInvite {
  groupName: string;
  materialTitle: string;
  memberCount: number;
  isFull: boolean;
}

export interface IGroupCreate {
  materialId: string;
  name?: string;
  streakMode: StreakModeEnum;
  // Only for a user without a nickname yet
  nickname?: string;
}

export interface IGroupUpdate {
  name?: string;
  streakMode?: StreakModeEnum;
}

// Why the server said no, as the code it sends
export type GroupRefusalCode =
  | "removed"
  | "full"
  | "nickname_required"
  | "too_big_for_collective"
  | "too_many_groups"
  | "not_own_material"
  | "already_nudged"
  | "already_studied"
  | "nudges_off"
  | "too_many_nudges";

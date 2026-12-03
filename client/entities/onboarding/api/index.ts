import axios from "axios";
import {
  IOnboardingAnswers,
  IOnboardingRecommendations,
  IOnboardingSetup,
  IOnboardingSetupResult,
  IOnboardingState,
} from "../model";

const url = (path = "") => `${process.env.NEXT_PUBLIC_API_HTTP}/onboarding${path}`;
const auth = (token: string | undefined) => ({ headers: { Authorization: `Bearer ${token}` } });

export const getOnboarding = async (token: string | undefined): Promise<IOnboardingState> =>
  (await axios.get(url(), auth(token))).data;

export const saveOnboarding = async (token: string | undefined, body: IOnboardingAnswers): Promise<IOnboardingState> =>
  (await axios.put(url(), body, auth(token))).data;

export const getOnboardingRecommendations = async (token: string | undefined): Promise<IOnboardingRecommendations> =>
  (await axios.get(url("/recommendations"), auth(token))).data;

export const setupOnboarding = async (token: string | undefined, body: IOnboardingSetup): Promise<IOnboardingSetupResult> =>
  (await axios.post(url("/setup"), body, auth(token))).data;

// Finishing, skipping and closing the Today card: each is said once and stays
export const markOnboarding = async (
  token: string | undefined,
  mark: "complete" | "skip" | "dismiss-card",
): Promise<IOnboardingState> => (await axios.post(url(`/${mark}`), null, auth(token))).data;

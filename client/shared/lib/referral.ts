// The "join" link of a share card leaves its code in this cookie for a month; the first profile save of a
// new account sends it to the server, which counts the sign-up for the card's author
export const REFERRAL_COOKIE = "st_ref";
export const REFERRAL_DAYS = 30;

const CODE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;

export const normalizeReferralCode = (value: string | null | undefined) => {
  const code = value?.trim().toUpperCase();
  return code && CODE.test(code) ? code : null;
};

export const readReferralCookie = (): string | null => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${REFERRAL_COOKIE}=`));
  return normalizeReferralCode(match?.slice(REFERRAL_COOKIE.length + 1));
};

export const clearReferralCookie = () => {
  if (typeof document !== "undefined") document.cookie = `${REFERRAL_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
};

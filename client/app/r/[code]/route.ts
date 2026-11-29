import { NextResponse } from "next/server";
import { normalizeReferralCode, REFERRAL_COOKIE, REFERRAL_DAYS } from "@/shared/lib/referral";

// The "join" link under a share card: remembers whose card it was, then opens sign-up.
// The server counts it only if the account is new, so a wrong or old code does no harm
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = normalizeReferralCode((await params).code);
  const response = NextResponse.redirect(new URL(code ? "/sign-up" : "/", request.url));

  if (code) {
    response.cookies.set(REFERRAL_COOKIE, code, {
      maxAge: REFERRAL_DAYS * 24 * 60 * 60,
      path: "/",
      sameSite: "lax",
      // Read by the page that saves the profile, so not HttpOnly; it says only whose link it was
      httpOnly: false,
    });
  }

  return response;
}

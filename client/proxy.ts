import { type NextRequest } from "next/server";
import { updateSession } from "./entities/auth/api/middleware";
import { isLanguage, LANGUAGE_COOKIE } from "./shared/i18n/config";

export async function proxy(request: NextRequest) {
  // The landing page's per-language addresses (/home?lang=nb, named in hreflang) answer in that
  // language to visitors who haven't picked one, search engines among them. Only this request sees
  // it: a saved choice still wins and nothing is stored
  const lang = request.nextUrl.searchParams.get("lang");
  if (request.nextUrl.pathname === "/home" && isLanguage(lang) && !request.cookies.has(LANGUAGE_COOKIE)) {
    request.cookies.set(LANGUAGE_COOKIE, lang);
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - monitoring (the Sentry tunnel: error reports need no session check)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|monitoring|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

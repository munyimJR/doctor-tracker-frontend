import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/config/session";

/**
 * First line of route protection: visitors without a session cookie never receive
 * a portal page. This check is only about the cookie's presence. The API verifies
 * the session on every request, so a forged cookie gives no access to data.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname === "/login") {
    // "expired" means the API rejected the cookie, so the login page must open.
    return hasSession && !searchParams.has("expired")
      ? NextResponse.redirect(new URL("/dashboard", request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Every page, except API requests, Next.js internals and files such as icons.
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};

import { NextResponse, type NextRequest } from "next/server";

import { TOKEN_COOKIE } from "@/presentation/auth/token-store";

/**
 * Next 16's `proxy.ts` (the middleware replacement): the auth guard now
 * runs on the Node runtime. Same rule as the React and Angular apps —
 * no token, no dashboard — expressed in one place for every route.
 */
export default function proxy(request: NextRequest) {
  const hasToken = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);
  const { pathname } = request.nextUrl;

  if (!hasToken && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasToken && pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};

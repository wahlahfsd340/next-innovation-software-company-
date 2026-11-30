import { NextResponse, type NextRequest } from "next/server";

// First gate only: redirects when there is no session cookie. The server layout verifies it with the API,
// and the backend authorizes every request. (Site and API must share a parent domain in production.)
export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/login" || req.cookies.get("session")) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login", req.url));
}
export const config = { matcher: ["/admin/:path*"] };

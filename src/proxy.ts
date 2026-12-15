import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "nr_portfolio_admin_session";
const STATE_CHANGING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Enforce strict same-origin policy on state-changing API requests (CSRF + CORS protection)
  if (pathname.startsWith("/api/") && STATE_CHANGING.has(request.method)) {
    const origin = request.headers.get("origin");
    const expectedOrigin = request.nextUrl.origin;
    const hostHeader = request.headers.get("host");
    if (origin) {
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        return NextResponse.json({ error: "Invalid Origin header." }, { status: 403 });
      }
      if (origin !== expectedOrigin && originHost !== hostHeader) {
        return NextResponse.json(
          { error: "Cross-origin state-changing requests are blocked." },
          { status: 403 }
        );
      }
    }
  }

  // Gate /admin routes when session cookie is missing (full cryptographic verification runs in page/API)
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    if (!hasCookie) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};

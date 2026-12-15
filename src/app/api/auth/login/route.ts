import { NextRequest, NextResponse } from "next/server";
import {
  authenticateAdmin,
  checkRateLimit,
  isHttpsRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`login:${ip}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait one minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const result = await authenticateAdmin(email, password);
    if (!result.ok || !result.token) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const res = NextResponse.json({
      ok: true,
      mustChangeDefaultPassword: Boolean(result.mustChangeDefaultPassword),
    });

    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req.headers, req.nextUrl.protocol),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Malformed request payload." }, { status: 400 });
  }
}

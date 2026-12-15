import { NextRequest, NextResponse } from "next/server";
import {
  changeAdminPassword,
  checkRateLimit,
  getAdminSession,
  isHttpsRequest,
  resetPasswordWithRecoveryCode,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json(session);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`pw:${ip}`, 6, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
  }

  try {
    const body = (await req.json()) as {
      action?: "change" | "reset";
      currentPassword?: string;
      newPassword?: string;
      email?: string;
      recoveryCode?: string;
    };

    if (body.action === "reset") {
      const res = await resetPasswordWithRecoveryCode(
        body.email || "",
        body.recoveryCode || "",
        body.newPassword || ""
      );
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await changeAdminPassword(body.currentPassword || "", body.newPassword || "");
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const response = NextResponse.json({ ok: true, reauthRequired: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req.headers, req.nextUrl.protocol),
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

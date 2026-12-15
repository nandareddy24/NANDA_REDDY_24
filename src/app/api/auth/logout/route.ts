import { NextRequest, NextResponse } from "next/server";
import {
  getAdminSession,
  invalidateAllSessions,
  isHttpsRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  let allDevices = false;
  try {
    const body = (await req.json()) as { allDevices?: boolean };
    allDevices = Boolean(body?.allDevices);
  } catch {
    // empty body is valid
  }

  if (allDevices) {
    const session = await getAdminSession();
    if (session.authenticated) {
      await invalidateAllSessions();
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req.headers, req.nextUrl.protocol),
    path: "/",
    maxAge: 0,
  });
  return res;
}

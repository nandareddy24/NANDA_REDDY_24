import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getAdminSession } from "@/lib/auth";
import { readAnalytics, trackAnalyticsEvent } from "@/lib/cms";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await readAnalytics();
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`analytics:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  try {
    const body = (await req.json()) as {
      type?: "view" | "resume_download" | "project_click";
      slug?: string;
    };
    if (!body.type || !["view", "resume_download", "project_click"].includes(body.type)) {
      return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
    }
    await trackAnalyticsEvent(body.type, body.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to track event" }, { status: 400 });
  }
}

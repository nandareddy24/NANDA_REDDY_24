import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getAdminSession } from "@/lib/auth";
import {
  appendMessage,
  deleteMessage,
  markMessageRead,
  readMessages,
  sanitizePlainText,
} from "@/lib/cms";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const messages = await readMessages();
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`contact:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Too many messages sent recently. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };

    const name = sanitizePlainText(body.name || "", 120);
    const email = sanitizePlainText(body.email || "", 160);
    const subject = sanitizePlainText(body.subject || "", 200);
    const message = sanitizePlainText(body.message || "", 3000);

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (subject.length < 3) {
      return NextResponse.json({ error: "Please enter a subject." }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Message should be at least 10 characters long." },
        { status: 400 }
      );
    }

    const saved = await appendMessage({ name, email, subject, message });

    // Optional Resend / webhook delivery when configured via env var
    if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
          to: [process.env.CONTACT_TO_EMAIL],
          subject: `[Portfolio Inquiry] ${subject}`,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      id: saved.id,
      message: "Your message has been delivered and saved to the portfolio inbox.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { id?: string; read?: boolean };
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const messages = await markMessageRead(body.id, Boolean(body.read));
  return NextResponse.json({ messages });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const messages = await deleteMessage(id);
  return NextResponse.json({ messages });
}

import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  publishDraftContent,
  readStore,
  restoreVersion,
  saveDraftContent,
  writeStore,
} from "@/lib/cms";
import { PortfolioContent, PortfolioStore } from "@/types/portfolio";

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("mode");

  if (mode === "admin") {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const store = await readStore();
    return NextResponse.json(store);
  }

  if (mode === "draft") {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const store = await readStore();
    return NextResponse.json(store.draft);
  }

  const store = await readStore();
  return NextResponse.json(store.published);
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: "save_draft" | "publish" | "restore" | "import_backup";
      draft?: PortfolioContent;
      label?: string;
      versionId?: string;
      backup?: PortfolioStore;
    };

    if (body.action === "save_draft") {
      if (!body.draft || !body.draft.hero || !body.draft.about) {
        return NextResponse.json({ error: "Invalid draft payload." }, { status: 400 });
      }
      const updated = await saveDraftContent(body.draft);
      return NextResponse.json(updated);
    }

    if (body.action === "publish") {
      if (body.draft) {
        await saveDraftContent(body.draft);
      }
      const updated = await publishDraftContent(body.label);
      return NextResponse.json(updated);
    }

    if (body.action === "restore") {
      if (!body.versionId) {
        return NextResponse.json({ error: "versionId is required." }, { status: 400 });
      }
      const updated = await restoreVersion(body.versionId);
      if (!updated) {
        return NextResponse.json({ error: "Version snapshot not found." }, { status: 404 });
      }
      return NextResponse.json(updated);
    }

    if (body.action === "import_backup") {
      const b = body.backup;
      if (!b || !b.published || !b.draft || !b.published.hero) {
        return NextResponse.json({ error: "Invalid backup JSON format." }, { status: 400 });
      }
      await writeStore(b);
      return NextResponse.json(b);
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to process portfolio update." }, { status: 400 });
  }
}

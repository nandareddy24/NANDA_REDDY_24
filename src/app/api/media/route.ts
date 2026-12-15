import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getAdminSession } from "@/lib/auth";
import {
  addMediaAsset,
  deleteMediaAsset,
  readStore,
  sanitizePlainText,
  updateMediaAsset,
} from "@/lib/cms";
import { MediaAsset } from "@/types/portfolio";

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_EXT = new Set(["png", "jpg", "jpeg", "webp", "pdf"]);

function detectRealType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  // PDF: %PDF
  if (buf.subarray(0, 4).toString("ascii") === "%PDF") {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await readStore();
  return NextResponse.json({ mediaLibrary: store.mediaLibrary });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`media:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many uploads. Please wait." }, { status: 429 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files");
    const category = sanitizePlainText(
      String(formData.get("category") || "general"),
      40
    ) as MediaAsset["category"];
    const caption = sanitizePlainText(String(formData.get("caption") || ""), 200);
    const alt = sanitizePlainText(String(formData.get("alt") || ""), 200);

    if (!files.length) {
      return NextResponse.json({ error: "No files provided." }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const created: MediaAsset[] = [];

    for (const item of files) {
      if (!(item instanceof File)) continue;
      if (item.size === 0 || item.size > MAX_BYTES) {
        return NextResponse.json(
          { error: `File "${item.name}" exceeds the 15 MB limit or is empty.` },
          { status: 400 }
        );
      }

      const origExt = item.name.split(".").pop()?.toLowerCase() || "";
      if (!ALLOWED_EXT.has(origExt)) {
        return NextResponse.json(
          { error: `Unsupported extension on "${item.name}". Allowed: PNG, JPG, JPEG, WebP, PDF.` },
          { status: 400 }
        );
      }

      const buf = Buffer.from(await item.arrayBuffer());
      const detected = detectRealType(buf);
      if (!detected) {
        return NextResponse.json(
          { error: `File "${item.name}" failed content-signature verification.` },
          { status: 400 }
        );
      }

      const safeBase =
        item.name
          .replace(/\.[^.]+$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 48) || "asset";

      const uniqueName = `${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${detected.ext}`;
      await fs.writeFile(path.join(uploadsDir, uniqueName), buf);

      const asset: MediaAsset = {
        id: `media-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
        fileName: item.name,
        url: `/uploads/${uniqueName}`,
        mimeType: detected.mime,
        sizeBytes: buf.length,
        category: category || "general",
        caption: caption || safeBase.replace(/-/g, " "),
        alt: alt || caption || item.name,
        source: "upload",
        uploadedAt: new Date().toISOString(),
      };

      await addMediaAsset(asset);
      created.push(asset);
    }

    const store = await readStore();
    return NextResponse.json({ created, mediaLibrary: store.mediaLibrary });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      caption?: string;
      alt?: string;
      category?: MediaAsset["category"];
    };
    if (!body.id) {
      return NextResponse.json({ error: "Asset id is required." }, { status: 400 });
    }
    const updated = await updateMediaAsset(body.id, {
      ...(body.caption !== undefined ? { caption: sanitizePlainText(body.caption, 200) } : {}),
      ...(body.alt !== undefined ? { alt: sanitizePlainText(body.alt, 200) } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
    });
    if (!updated) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    return NextResponse.json({ mediaLibrary: updated.mediaLibrary });
  } catch {
    return NextResponse.json({ error: "Failed to update asset." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Asset id is required." }, { status: 400 });
  }
  const updated = await deleteMediaAsset(id);
  if (!updated) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }
  return NextResponse.json({ mediaLibrary: updated.mediaLibrary });
}

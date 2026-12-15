import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getAdminSession, isHttpsRequest } from "@/lib/auth";
import { addMediaAsset, readStore, sanitizePlainText } from "@/lib/cms";
import { MediaAsset } from "@/types/portfolio";

const DRIVE_OAUTH_COOKIE = "nr_gdrive_access_token";

function parseDriveUrl(rawUrl: string): { kind: "folder" | "file" | null; id: string | null } {
  try {
    const u = new URL(rawUrl.trim());
    if (!u.hostname.includes("drive.google.com") && !u.hostname.includes("docs.google.com")) {
      return { kind: null, id: null };
    }
    const folderMatch = u.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (folderMatch) return { kind: "folder", id: folderMatch[1] };

    const fileMatch = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch) return { kind: "file", id: fileMatch[1] };

    const qId = u.searchParams.get("id");
    if (qId && /^[a-zA-Z0-9_-]+$/.test(qId)) {
      return { kind: "file", id: qId };
    }
    return { kind: null, id: null };
  } catch {
    return { kind: null, id: null };
  }
}

function detectSignature(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  if (buf.subarray(0, 4).toString("ascii") === "%PDF") {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const oauthConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const hasAccessToken = Boolean(req.cookies.get(DRIVE_OAUTH_COOKIE)?.value);

  const code = req.nextUrl.searchParams.get("code");
  if (code && oauthConfigured) {
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `${req.nextUrl.origin}/api/drive`;

    try {
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenRes.ok) {
        return NextResponse.redirect(new URL("/admin?drive_error=oauth_exchange_failed", req.url));
      }

      const tokenJson = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
      if (!tokenJson.access_token) {
        return NextResponse.redirect(new URL("/admin?drive_error=no_token", req.url));
      }

      const res = NextResponse.redirect(new URL("/admin?drive_connected=1", req.url));
      res.cookies.set(DRIVE_OAUTH_COOKIE, tokenJson.access_token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttpsRequest(req.headers, req.nextUrl.protocol),
        path: "/",
        maxAge: tokenJson.expires_in || 3500,
      });
      return res;
    } catch {
      return NextResponse.redirect(new URL("/admin?drive_error=oauth_error", req.url));
    }
  }

  let authUrl: string | null = null;
  if (oauthConfigured) {
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `${req.nextUrl.origin}/api/drive`;
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/drive.readonly",
      access_type: "online",
      prompt: "consent",
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  return NextResponse.json({
    oauthConfigured,
    connected: hasAccessToken,
    authUrl,
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`drive:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many Drive requests. Please wait." }, { status: 429 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: "inspect" | "import" | "disconnect";
      url?: string;
      fileIds?: string[];
      category?: MediaAsset["category"];
      captionPrefix?: string;
    };

    if (body.action === "disconnect") {
      const res = NextResponse.json({ ok: true, connected: false });
      res.cookies.set(DRIVE_OAUTH_COOKIE, "", { path: "/", maxAge: 0 });
      return res;
    }

    const accessToken = req.cookies.get(DRIVE_OAUTH_COOKIE)?.value;
    const parsed = parseDriveUrl(body.url || "");

    if (body.action === "inspect") {
      if (!parsed.id || !parsed.kind) {
        return NextResponse.json(
          { error: "Please paste a valid Google Drive file or folder URL." },
          { status: 400 }
        );
      }

      if (accessToken) {
        if (parsed.kind === "folder") {
          const q = encodeURIComponent(`'${parsed.id}' in parents and trashed = false`);
          const apiUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,size,thumbnailLink)&pageSize=50`;
          const r = await fetch(apiUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (!r.ok) {
            return NextResponse.json(
              {
                accessible: false,
                requiresOAuth: true,
                kind: "folder",
                id: parsed.id,
                error: "Google Drive denied access to this folder. Reconnect OAuth or verify permissions.",
              },
              { status: r.status }
            );
          }
          const data = (await r.json()) as {
            files?: { id: string; name: string; mimeType: string; size?: string }[];
          };
          const supported = (data.files || []).filter((f) =>
            ["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(f.mimeType)
          );
          return NextResponse.json({
            accessible: true,
            kind: "folder",
            id: parsed.id,
            files: supported.map((f) => ({
              id: f.id,
              name: f.name,
              mimeType: f.mimeType,
              sizeBytes: Number(f.size || 0),
            })),
          });
        } else {
          const apiUrl = `https://www.googleapis.com/drive/v3/files/${parsed.id}?fields=id,name,mimeType,size`;
          const r = await fetch(apiUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (!r.ok) {
            return NextResponse.json(
              {
                accessible: false,
                requiresOAuth: true,
                kind: "file",
                id: parsed.id,
                error: "Google Drive denied access to this file.",
              },
              { status: r.status }
            );
          }
          const f = (await r.json()) as {
            id: string;
            name: string;
            mimeType: string;
            size?: string;
          };
          return NextResponse.json({
            accessible: true,
            kind: "file",
            id: parsed.id,
            files: [
              {
                id: f.id,
                name: f.name,
                mimeType: f.mimeType,
                sizeBytes: Number(f.size || 0),
              },
            ],
          });
        }
      }

      // Without OAuth token: check if an individual file is publicly readable via Drive export endpoint
      if (parsed.kind === "folder") {
        return NextResponse.json({
          accessible: false,
          requiresOAuth: true,
          kind: "folder",
          id: parsed.id,
          error:
            "Folder inspection requires Google Drive OAuth permissions. Connect Google Drive (via GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) or paste individual publicly shared file links / upload files directly.",
        });
      }

      const probeUrl = `https://drive.google.com/uc?export=download&id=${parsed.id}`;
      const probe = await fetch(probeUrl, { method: "GET", redirect: "follow" });
      const contentType = probe.headers.get("content-type") || "";
      const contentLength = Number(probe.headers.get("content-length") || 0);

      if (!probe.ok || contentType.includes("text/html")) {
        return NextResponse.json({
          accessible: false,
          requiresOAuth: true,
          kind: "file",
          id: parsed.id,
          error:
            "This Drive file is private, restricted, or requires interactive sign-in. Connect Google Drive OAuth or grant 'Anyone with the link' read access, or upload the file directly.",
        });
      }

      const disp = probe.headers.get("content-disposition") || "";
      const nameMatch = disp.match(/filename="?([^"]+)"?/i);
      return NextResponse.json({
        accessible: true,
        kind: "file",
        id: parsed.id,
        files: [
          {
            id: parsed.id,
            name: nameMatch ? nameMatch[1] : `drive-asset-${parsed.id.slice(0, 8)}`,
            mimeType: contentType,
            sizeBytes: contentLength,
          },
        ],
      });
    }

    if (body.action === "import") {
      const ids = (body.fileIds || []).filter((id) => /^[a-zA-Z0-9_-]+$/.test(id));
      if (!ids.length) {
        return NextResponse.json({ error: "Select at least one Drive file to import." }, { status: 400 });
      }

      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadsDir, { recursive: true });
      const category = (body.category || "general") as MediaAsset["category"];
      const imported: MediaAsset[] = [];
      const failed: { id: string; reason: string }[] = [];

      for (const fileId of ids) {
        try {
          const downloadUrl = accessToken
            ? `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`
            : `https://drive.google.com/uc?export=download&id=${fileId}`;

          const r = await fetch(downloadUrl, {
            headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
            redirect: "follow",
          });

          if (!r.ok) {
            failed.push({ id: fileId, reason: `HTTP ${r.status} from Google Drive` });
            continue;
          }

          const arrBuf = await r.arrayBuffer();
          const buf = Buffer.from(arrBuf);
          if (buf.length > 15 * 1024 * 1024) {
            failed.push({ id: fileId, reason: "Exceeds 15 MB limit" });
            continue;
          }

          const detected = detectSignature(buf);
          if (!detected) {
            failed.push({
              id: fileId,
              reason: "Restricted permission page or unsupported file type (allowed: PNG, JPG, WebP, PDF)",
            });
            continue;
          }

          const disp = r.headers.get("content-disposition") || "";
          const nameMatch = disp.match(/filename="?([^"]+)"?/i);
          const origName = nameMatch ? nameMatch[1] : `drive-${fileId.slice(0, 8)}.${detected.ext}`;
          const uniqueName = `drive-${fileId.slice(0, 10)}-${Date.now()}.${detected.ext}`;
          await fs.writeFile(path.join(uploadsDir, uniqueName), buf);

          const asset: MediaAsset = {
            id: `media-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
            fileName: origName,
            url: `/uploads/${uniqueName}`,
            mimeType: detected.mime,
            sizeBytes: buf.length,
            category,
            caption: sanitizePlainText(
              body.captionPrefix ? `${body.captionPrefix}: ${origName}` : origName,
              180
            ),
            alt: sanitizePlainText(origName, 180),
            source: "google-drive",
            uploadedAt: new Date().toISOString(),
          };
          await addMediaAsset(asset);
          imported.push(asset);
        } catch {
          failed.push({ id: fileId, reason: "Network or permission error while downloading" });
        }
      }

      const store = await readStore();
      return NextResponse.json({
        imported,
        failed,
        mediaLibrary: store.mediaLibrary,
      });
    }

    return NextResponse.json({ error: "Invalid Drive action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Drive request failed." }, { status: 500 });
  }
}

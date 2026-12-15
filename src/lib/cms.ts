import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  AnalyticsStore,
  ContactMessage,
  MediaAsset,
  PortfolioContent,
  PortfolioStore,
  VersionSnapshot,
} from "@/types/portfolio";
import { INITIAL_STORE } from "@/lib/default-data";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "portfolio.json");
const MESSAGES_PATH = path.join(DATA_DIR, "messages.json");
const ANALYTICS_PATH = path.join(DATA_DIR, "analytics.json");

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, filePath);
}

export async function readStore(): Promise<PortfolioStore> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as PortfolioStore;
    if (!parsed.published || !parsed.draft) {
      throw new Error("Invalid store shape");
    }
    return parsed;
  } catch {
    await atomicWriteJson(STORE_PATH, INITIAL_STORE);
    return INITIAL_STORE;
  }
}

export async function writeStore(store: PortfolioStore): Promise<void> {
  store.updatedAt = new Date().toISOString();
  await atomicWriteJson(STORE_PATH, store);
}

export async function getPublishedContent(): Promise<PortfolioContent> {
  const store = await readStore();
  return store.published;
}

export async function getDraftContent(): Promise<PortfolioContent> {
  const store = await readStore();
  return store.draft;
}

export async function saveDraftContent(draft: PortfolioContent): Promise<PortfolioStore> {
  const store = await readStore();
  store.draft = draft;
  await writeStore(store);
  return store;
}

export async function publishDraftContent(label?: string): Promise<PortfolioStore> {
  const store = await readStore();
  const snapshot: VersionSnapshot = {
    id: `v-${Date.now()}`,
    createdAt: new Date().toISOString(),
    label: label?.trim() || `Published ${new Date().toLocaleString("en-IN")}`,
    content: structuredClone(store.published),
  };
  store.versions = [snapshot, ...(store.versions || [])].slice(0, 20);
  store.published = structuredClone(store.draft);
  await writeStore(store);
  return store;
}

export async function restoreVersion(versionId: string): Promise<PortfolioStore | null> {
  const store = await readStore();
  const found = store.versions.find((v) => v.id === versionId);
  if (!found) return null;

  const backupBeforeRestore: VersionSnapshot = {
    id: `v-${Date.now()}`,
    createdAt: new Date().toISOString(),
    label: `Auto-backup before restoring "${found.label}"`,
    content: structuredClone(store.published),
  };
  store.versions = [backupBeforeRestore, ...store.versions].slice(0, 20);
  store.draft = structuredClone(found.content);
  store.published = structuredClone(found.content);
  await writeStore(store);
  return store;
}

export async function addMediaAsset(asset: MediaAsset): Promise<PortfolioStore> {
  const store = await readStore();
  store.mediaLibrary = [asset, ...store.mediaLibrary];
  await writeStore(store);
  return store;
}

export async function updateMediaAsset(
  id: string,
  patch: Partial<Pick<MediaAsset, "caption" | "alt" | "category">>
): Promise<PortfolioStore | null> {
  const store = await readStore();
  const idx = store.mediaLibrary.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  store.mediaLibrary[idx] = { ...store.mediaLibrary[idx], ...patch };
  await writeStore(store);
  return store;
}

export async function deleteMediaAsset(id: string): Promise<PortfolioStore | null> {
  const store = await readStore();
  const target = store.mediaLibrary.find((m) => m.id === id);
  if (!target) return null;

  if (target.url.startsWith("/uploads/")) {
    const safeName = path.basename(target.url);
    const fullPath = path.join(process.cwd(), "public", "uploads", safeName);
    await fs.unlink(fullPath).catch(() => {});
  }

  store.mediaLibrary = store.mediaLibrary.filter((m) => m.id !== id);
  await writeStore(store);
  return store;
}

export async function readMessages(): Promise<ContactMessage[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(MESSAGES_PATH, "utf-8");
    return JSON.parse(raw) as ContactMessage[];
  } catch {
    return [];
  }
}

export async function appendMessage(
  msg: Omit<ContactMessage, "id" | "createdAt" | "read">
): Promise<ContactMessage> {
  const list = await readMessages();
  const created: ContactMessage = {
    ...msg,
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  await atomicWriteJson(MESSAGES_PATH, [created, ...list].slice(0, 200));
  return created;
}

export async function markMessageRead(id: string, read: boolean): Promise<ContactMessage[]> {
  const list = await readMessages();
  const updated = list.map((m) => (m.id === id ? { ...m, read } : m));
  await atomicWriteJson(MESSAGES_PATH, updated);
  return updated;
}

export async function deleteMessage(id: string): Promise<ContactMessage[]> {
  const list = await readMessages();
  const updated = list.filter((m) => m.id !== id);
  await atomicWriteJson(MESSAGES_PATH, updated);
  return updated;
}

const DEFAULT_ANALYTICS: AnalyticsStore = {
  totalViews: 0,
  resumeDownloads: 0,
  projectClicks: {},
  dailyViews: {},
};

export async function readAnalytics(): Promise<AnalyticsStore> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(ANALYTICS_PATH, "utf-8");
    return { ...DEFAULT_ANALYTICS, ...(JSON.parse(raw) as Partial<AnalyticsStore>) };
  } catch {
    return { ...DEFAULT_ANALYTICS };
  }
}

export async function trackAnalyticsEvent(
  type: "view" | "resume_download" | "project_click",
  slug?: string
): Promise<AnalyticsStore> {
  const current = await readAnalytics();
  const today = new Date().toISOString().slice(0, 10);

  if (type === "view") {
    current.totalViews += 1;
    current.dailyViews[today] = (current.dailyViews[today] || 0) + 1;
  } else if (type === "resume_download") {
    current.resumeDownloads += 1;
  } else if (type === "project_click" && slug) {
    current.projectClicks[slug] = (current.projectClicks[slug] || 0) + 1;
  }

  // Keep only last 30 daily entries
  const keys = Object.keys(current.dailyViews).sort();
  if (keys.length > 30) {
    for (const k of keys.slice(0, keys.length - 30)) {
      delete current.dailyViews[k];
    }
  }

  await atomicWriteJson(ANALYTICS_PATH, current);
  return current;
}

export function sanitizePlainText(input: string, maxLen = 4000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

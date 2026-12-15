import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cookies } from "next/headers";

const DATA_DIR = path.join(process.cwd(), "data");
const ADMIN_PATH = path.join(DATA_DIR, "admin.json");
export const SESSION_COOKIE_NAME = "nr_portfolio_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

interface AdminAccount {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  sessionSecret: string;
  recoveryCodeHash: string;
  tokenVersion: number;
  mustChangeDefaultPassword: boolean;
  updatedAt: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

async function ensureAdminAccount(): Promise<AdminAccount> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(ADMIN_PATH, "utf-8");
    const parsed = JSON.parse(raw) as AdminAccount;
    if (parsed.email && parsed.passwordHash && parsed.sessionSecret) {
      return parsed;
    }
    throw new Error("Corrupt admin file");
  } catch {
    const defaultEmail = process.env.ADMIN_EMAIL || "nandakumarreddy63@gmail.com";
    const generatedPass =
      process.env.ADMIN_INITIAL_PASSWORD || crypto.randomBytes(12).toString("base64url");
    const salt = crypto.randomBytes(16).toString("hex");
    const recoveryCode = `NR-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    const account: AdminAccount = {
      email: defaultEmail.toLowerCase(),
      passwordSalt: salt,
      passwordHash: hashPassword(generatedPass, salt),
      sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
      recoveryCodeHash: sha256(recoveryCode),
      tokenVersion: 1,
      mustChangeDefaultPassword: !process.env.ADMIN_INITIAL_PASSWORD,
      updatedAt: new Date().toISOString(),
    };

    await fs.writeFile(ADMIN_PATH, JSON.stringify(account, null, 2), "utf-8");
    await fs.writeFile(
      path.join(DATA_DIR, "RECOVERY_CODE.txt"),
      `Admin Email: ${account.email}\nInitial One-Time Password: ${generatedPass}\nRecovery Code (for password reset at /admin/login): ${recoveryCode}\nKeep this file private and delete after saving.\n`,
      "utf-8"
    );
    return account;
  }
}

async function saveAdminAccount(account: AdminAccount): Promise<void> {
  account.updatedAt = new Date().toISOString();
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${ADMIN_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(account, null, 2), "utf-8");
  await fs.rename(tmp, ADMIN_PATH);
}

function signToken(payload: { email: string; exp: number; ver: number }, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(
  token: string,
  secret: string
): { email: string; exp: number; ver: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as {
      email: string;
      exp: number;
      ver: number;
    };
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; token?: string; mustChangeDefaultPassword?: boolean }> {
  const account = await ensureAdminAccount();
  if (email.trim().toLowerCase() !== account.email) {
    return { ok: false };
  }
  if (!verifyPassword(password, account.passwordSalt, account.passwordHash)) {
    return { ok: false };
  }
  const token = signToken(
    {
      email: account.email,
      exp: Date.now() + SESSION_TTL_MS,
      ver: account.tokenVersion,
    },
    account.sessionSecret
  );
  return {
    ok: true,
    token,
    mustChangeDefaultPassword: account.mustChangeDefaultPassword,
  };
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  email?: string;
  mustChangeDefaultPassword?: boolean;
}> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return { authenticated: false };

  const account = await ensureAdminAccount();
  const payload = verifyToken(rawToken, account.sessionSecret);
  if (!payload || payload.ver !== account.tokenVersion || payload.email !== account.email) {
    return { authenticated: false };
  }
  return {
    authenticated: true,
    email: account.email,
    mustChangeDefaultPassword: account.mustChangeDefaultPassword,
  };
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 10) {
    return { ok: false, error: "New password must be at least 10 characters." };
  }
  const account = await ensureAdminAccount();
  if (!verifyPassword(currentPassword, account.passwordSalt, account.passwordHash)) {
    return { ok: false, error: "Current password is incorrect." };
  }
  const newSalt = crypto.randomBytes(16).toString("hex");
  account.passwordSalt = newSalt;
  account.passwordHash = hashPassword(newPassword, newSalt);
  account.mustChangeDefaultPassword = false;
  account.tokenVersion += 1;
  await saveAdminAccount(account);
  return { ok: true };
}

export async function resetPasswordWithRecoveryCode(
  email: string,
  recoveryCode: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 10) {
    return { ok: false, error: "New password must be at least 10 characters." };
  }
  const account = await ensureAdminAccount();
  if (email.trim().toLowerCase() !== account.email) {
    return { ok: false, error: "Email does not match the registered admin account." };
  }
  if (sha256(recoveryCode.trim()) !== account.recoveryCodeHash) {
    return { ok: false, error: "Invalid recovery code." };
  }
  const newSalt = crypto.randomBytes(16).toString("hex");
  const nextRecovery = `NR-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  account.passwordSalt = newSalt;
  account.passwordHash = hashPassword(newPassword, newSalt);
  account.recoveryCodeHash = sha256(nextRecovery);
  account.mustChangeDefaultPassword = false;
  account.tokenVersion += 1;
  await saveAdminAccount(account);
  await fs.writeFile(
    path.join(DATA_DIR, "RECOVERY_CODE.txt"),
    `Admin Email: ${account.email}\nNew Recovery Code: ${nextRecovery}\n`,
    "utf-8"
  );
  return { ok: true };
}

export async function invalidateAllSessions(): Promise<void> {
  const account = await ensureAdminAccount();
  account.tokenVersion += 1;
  await saveAdminAccount(account);
}

export function isHttpsRequest(headers: Headers, protocol?: string): boolean {
  const xfProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (xfProto) return xfProto === "https";
  return protocol === "https:";
}

// Simple in-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

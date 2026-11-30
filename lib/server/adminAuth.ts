import crypto from "crypto";
import { getAdminByEmail, upsertAdminUser } from "@/lib/server/db";

export const ADMIN_COOKIE_NAME = "sleptwell_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "kumarabhishek2928@gmail.com"
)
  .trim()
  .toLowerCase();

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.RAZORPAY_KEY_SECRET ||
    "sleptwell_admin_signing_secret_2026"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  const expectedBuf = Buffer.from(hexHash, "hex");
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function createAdminSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email: email.trim().toLowerCase(), exp: Date.now() + SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): { email: string } | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (
      !parsed.email ||
      parsed.email.trim().toLowerCase() !== ALLOWED_ADMIN_EMAIL ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const k = part.slice(0, eqIdx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

export function getAdminSessionFromRequest(req: Request): { email: string } | null {
  const cookieToken = parseCookieValue(req.headers.get("cookie"), ADMIN_COOKIE_NAME);
  return verifyAdminSessionToken(cookieToken);
}

export function isAdminAuthorized(req: Request): boolean {
  if (getAdminSessionFromRequest(req)) return true;
  const envPass = process.env.ADMIN_PASSWORD || "";
  if (envPass && envPass !== "change_me") {
    const provided = req.headers.get("x-admin-password") || "";
    if (provided && provided === envPass) return true;
  }
  return false;
}

export async function ensureAdminSeeded(email: string, password: string): Promise<void> {
  const existing = await getAdminByEmail(email);
  if (existing) return;
  await upsertAdminUser(email, hashPassword(password));
}

export function createOrderAccessToken(orderId: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(`order:${orderId.trim().toUpperCase()}`)
    .digest("base64url");
}

export function verifyOrderAccessToken(
  orderId: string,
  token: string | null | undefined
): boolean {
  if (!token || !orderId) return false;
  const expected = createOrderAccessToken(orderId);
  const actualBuf = Buffer.from(token, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}


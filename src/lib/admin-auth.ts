import { createHmac, scryptSync } from "node:crypto";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { constantTimeEqual, hashPassword, verifyPassword } from "@/lib/crypto";

export const ADMIN_COOKIE_NAME = "as_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

const SESSION_CONTEXT = "amazing-studios-admin-session-v3";
const MIN_PASSWORD_LENGTH = 12;
const SECRET_FILE = join(process.cwd(), ".admin-secret");
const OVERRIDE_KEY = "admin_password_hash";
const CODE_LIFETIME_MS = 10 * 60 * 1000;

const NEW_HASH_PREFIX = "v2$";
// Legacy scrypt format: 16-byte salt + 64-byte hash, both hex, no pepper.
const LEGACY_HASH_PATTERN = /^[0-9a-f]{32}:[0-9a-f]{128}$/i;

/**
 * Recognises every hash format we accept. The v2 form is `v2$<salt>$<hash>`
 * and contains no colon at all, so an `includes(":")` test would silently
 * reject valid hashes.
 */
function looksLikeHash(value: string): boolean {
  return value.startsWith(NEW_HASH_PREFIX) || LEGACY_HASH_PATTERN.test(value);
}

type Credential = { kind: "hash"; stored: string } | { kind: "plaintext"; value: string };

/**
 * Credential sources, highest priority first:
 *   1. database override   - written by the password reset flow, so a reset
 *                            takes effect without a redeploy
 *   2. ADMIN_PASSWORD_HASH - scrypt hash from the environment
 *   3. ADMIN_PASSWORD      - plaintext env value
 *   4. .admin-secret       - git-ignored file (survives .env regeneration)
 */
async function readCredential(): Promise<Credential | null> {
  try {
    const rows = await db
      .select({ value: siteSettings.value })
      .from(siteSettings)
      .where(eq(siteSettings.key, OVERRIDE_KEY))
      .limit(1);
    const stored = rows[0]?.value?.trim();
    if (stored && looksLikeHash(stored)) {
      return { kind: "hash", stored };
    }
  } catch {
    // Database unavailable: fall through to the environment.
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (envHash && looksLikeHash(envHash)) {
    return { kind: "hash", stored: envHash };
  }

  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envPassword && envPassword.length >= MIN_PASSWORD_LENGTH) {
    return { kind: "plaintext", value: envPassword };
  }

  try {
    const raw = readFileSync(SECRET_FILE, "utf8").trim();
    if (raw.length < MIN_PASSWORD_LENGTH) return null;
    if (looksLikeHash(raw)) return { kind: "hash", stored: raw };
    return { kind: "plaintext", value: raw };
  } catch {
    return null;
  }
}

function verifyStoredHash(stored: string, input: string): boolean {
  if (stored.startsWith(NEW_HASH_PREFIX)) {
    const parts = stored.split("$");
    if (parts.length !== 3) return false;
    return verifyPassword(input, parts[1], parts[2]);
  }

  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return constantTimeEqual(scryptSync(input, salt, 64).toString("hex"), hash);
}

export async function isAdminConfigured(): Promise<boolean> {
  return (await readCredential()) !== null;
}

export async function isValidPassword(input: string): Promise<boolean> {
  if (!input) return false;
  const credential = await readCredential();
  if (!credential) return false;

  if (credential.kind === "hash") return verifyStoredHash(credential.stored, input);

  const matches = constantTimeEqual(input, credential.value);
  if (matches) upgradePlaintextFile(credential.value);
  return matches;
}

/** Rewrites a plaintext credential as a peppered hash the first time it is used. */
function upgradePlaintextFile(plaintext: string): void {
  try {
    const { salt, hash } = hashPassword(plaintext);
    writeFileSync(SECRET_FILE, `${NEW_HASH_PREFIX}${salt}$${hash}`, { mode: 0o600 });
    chmodSync(SECRET_FILE, 0o600);
  } catch (error) {
    console.error("Could not upgrade stored admin password:", error);
  }
}

async function sessionSecret(): Promise<string | null> {
  const credential = await readCredential();
  if (!credential) return null;
  return credential.kind === "hash" ? credential.stored : credential.value;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`${SESSION_CONTEXT}:${payload}`)
    .digest("hex");
}

/** Sessions carry their own expiry and are signed by the credential. */
export async function createSessionToken(): Promise<string | null> {
  const secret = await sessionSecret();
  if (!secret) return null;
  const expiresAt = String(Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiresAt}.${sign(expiresAt, secret)}`;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = await sessionSecret();
  if (!secret) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const [expiresAt, signature] = token.split(".");
  const expiry = Number(expiresAt);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) return false;

  return constantTimeEqual(signature ?? "", sign(expiresAt, secret));
}

/**
 * Persists a new password as a peppered hash in the database, so a reset
 * takes effect immediately without redeploying or editing environment
 * variables.
 */
export async function setPassword(password: string): Promise<boolean> {
  if (password.length < MIN_PASSWORD_LENGTH) return false;

  const { salt, hash } = hashPassword(password);
  const value = `${NEW_HASH_PREFIX}${salt}$${hash}`;

  await db
    .insert(siteSettings)
    .values({ key: OVERRIDE_KEY, value })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt: new Date() },
    });

  return true;
}

export const ADMIN_PASSWORD_MIN_LENGTH = MIN_PASSWORD_LENGTH;

/**
 * Short-lived token proving the password step succeeded, used to carry the
 * login across the second verification step without a server-side session.
 */
export async function createPendingToken(
  ttlMs: number = CODE_LIFETIME_MS,
): Promise<string | null> {
  const secret = await sessionSecret();
  if (!secret) return null;
  const expiresAt = String(Date.now() + ttlMs);
  return `${expiresAt}.${sign(`pending:${expiresAt}`, secret)}`;
}

export async function verifyPendingToken(token: string | null): Promise<boolean> {
  if (!token) return false;
  const secret = await sessionSecret();
  if (!secret) return false;

  const [expiresAt, signature] = token.split(".");
  const expiry = Number(expiresAt);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) return false;

  return constantTimeEqual(
    signature ?? "",
    sign(`pending:${expiresAt}`, secret),
  );
}

/** The address one-time codes are sent to. */
export function adminNotificationEmail(): string {
  return process.env.ADMIN_EMAIL?.trim() || siteConfigFallbackEmail();
}

function siteConfigFallbackEmail(): string {
  // Kept local so this module does not depend on the content module.
  return "benjaminobengsosu@gmail.com";
}


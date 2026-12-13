import { createHmac, scryptSync } from "node:crypto";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { constantTimeEqual, hashPassword, verifyPassword } from "@/lib/crypto";

export const ADMIN_COOKIE_NAME = "as_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

const SESSION_CONTEXT = "amazing-studios-admin-session-v2";
const MIN_PASSWORD_LENGTH = 12;
const SECRET_FILE = join(process.cwd(), ".admin-secret");

const NEW_HASH_PREFIX = "v2$";
// Legacy scrypt format produced by the original generator script:
// 16-byte salt + 64-byte hash, both hex, no pepper.
const LEGACY_HASH_PATTERN = /^[0-9a-f]{32}:[0-9a-f]{128}$/i;

/**
 * Recognises every hash format we accept. The v2 form is `v2$<salt>$<hash>`
 * and contains no colon at all, so an `includes(":")` test silently rejected
 * valid hashes and dropped the server into the "not configured" path.
 */
function looksLikeHash(value: string): boolean {
  return value.startsWith(NEW_HASH_PREFIX) || LEGACY_HASH_PATTERN.test(value);
}

type Credential =
  | { kind: "hash"; stored: string }
  | { kind: "plaintext"; value: string };

/**
 * Credential sources, in priority order. Everything stays server-side:
 *   1. ADMIN_PASSWORD_HASH  - scrypt hash, preferred for production.
 *   2. ADMIN_PASSWORD       - plaintext env value, for local use.
 *   3. .admin-secret        - git-ignored file (survives .env regeneration).
 */
function readCredential(): Credential | null {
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
    if (raw.length < MIN_PASSWORD_LENGTH) {
      return null;
    }
    if (looksLikeHash(raw)) {
      return { kind: "hash", stored: raw };
    }
    return { kind: "plaintext", value: raw };
  } catch {
    return null;
  }
}

/** Verifies against a stored hash string (peppered v2 or legacy format). */
function verifyStoredHash(stored: string, input: string): boolean {
  if (stored.startsWith(NEW_HASH_PREFIX)) {
    const parts = stored.split("$");
    if (parts.length !== 3) {
      return false;
    }
    return verifyPassword(input, parts[1], parts[2]);
  }

  const [salt, hash] = stored.split(":");
  if (!salt || !hash) {
    return false;
  }
  // Legacy hashes were created without a pepper.
  const derived = scryptSync(input, salt, 64).toString("hex");
  return constantTimeEqual(derived, hash);
}

/**
 * Rewrites a plaintext credential as a peppered scrypt hash the first time it
 * is used, so the stored secret is never readable as plain text again.
 */
function upgradePlaintextFile(plaintext: string): void {
  try {
    const { salt, hash } = hashPassword(plaintext);
    writeFileSync(SECRET_FILE, `${NEW_HASH_PREFIX}${salt}$${hash}`, {
      mode: 0o600,
    });
    chmodSync(SECRET_FILE, 0o600);
  } catch (error) {
    // Non-fatal: login still succeeds, we just retry the upgrade next time.
    console.error("Could not upgrade stored admin password:", error);
  }
}

export function isAdminConfigured(): boolean {
  return readCredential() !== null;
}

export function isValidPassword(input: string): boolean {
  if (!input) {
    return false;
  }

  const credential = readCredential();
  if (!credential) {
    return false;
  }

  if (credential.kind === "hash") {
    return verifyStoredHash(credential.stored, input);
  }

  const matches = constantTimeEqual(input, credential.value);
  if (matches) {
    upgradePlaintextFile(credential.value);
  }
  return matches;
}

/** The value sessions are signed with. Changes whenever the password does. */
function sessionSecret(): string | null {
  const credential = readCredential();
  if (!credential) {
    return null;
  }
  return credential.kind === "hash" ? credential.stored : credential.value;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`${SESSION_CONTEXT}:${payload}`)
    .digest("hex");
}

/**
 * Sessions carry their own expiry timestamp and are signed by the credential,
 * so they cannot be extended, forged, or used after the password changes.
 */
export function createSessionToken(): string | null {
  const secret = sessionSecret();
  if (!secret) {
    return null;
  }

  const expiresAt = String(Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiresAt}.${sign(expiresAt, secret)}`;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = sessionSecret();
  if (!secret) {
    return false;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  const [expiresAt, signature] = token.split(".");
  const expiry = Number(expiresAt);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) {
    return false;
  }

  return constantTimeEqual(signature ?? "", sign(expiresAt, secret));
}

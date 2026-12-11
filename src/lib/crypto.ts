import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Server-side cryptography for Amazing Studios.
 *
 * - Pepper: a secret kept OUTSIDE the password store. Even if the password
 *   file or database leaks, the hashes are useless without it.
 * - Data key: encrypts personal data (names, emails, phone numbers, messages)
 *   at rest so raw user data is never readable straight from the database.
 *
 * Secrets come from the environment when provided, otherwise from git-ignored
 * files that survive platform redeploys.
 */

const PEPPER_FILE = join(process.cwd(), ".pepper");
const DATA_KEY_FILE = join(process.cwd(), ".data-key");

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const SALT_BYTES = 16;
const HASH_BYTES = 64;

/** Reads a secret from env or a 0600 file, creating the file when missing. */
function loadSecret(envValue: string | undefined, path: string): string {
  const fromEnv = envValue?.trim();
  if (fromEnv && fromEnv.length >= 16) {
    return fromEnv;
  }

  try {
    const existing = readFileSync(path, "utf8").trim();
    if (existing.length >= 32) {
      return existing;
    }
  } catch {
    // File does not exist yet; create it below.
  }

  const generated = randomBytes(32).toString("hex");
  try {
    writeFileSync(path, generated, { mode: 0o600 });
    chmodSync(path, 0o600);
  } catch (error) {
    console.error(`Could not persist secret at ${path}:`, error);
  }
  return generated;
}

/** Secret mixed into every password hash. Keep it separate from the hashes. */
export function getPepper(): string {
  return loadSecret(process.env.ADMIN_PEPPER, PEPPER_FILE);
}

/** Secret used to encrypt personal data at rest. */
export function getDataKey(): string {
  return loadSecret(process.env.DATA_ENCRYPTION_KEY, DATA_KEY_FILE);
}

/** Normalises any secret string into a 32-byte AES-256 key. */
function key32(secret: string): Buffer {
  return createHash("sha256").update(secret, "utf8").digest();
}

/** Peppers then stretches the password with scrypt (salt + CPU cost). */
export function hashPassword(
  password: string,
  saltHex?: string,
): { salt: string; hash: string } {
  const salt = saltHex ?? randomBytes(SALT_BYTES).toString("hex");
  const peppered = createHmac("sha256", getPepper())
    .update(password, "utf8")
    .digest("hex");
  const hash = scryptSync(peppered, salt, HASH_BYTES, SCRYPT_PARAMS).toString(
    "hex",
  );
  return { salt, hash };
}

/** Constant-time verification of a peppered scrypt hash. */
export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): boolean {
  if (!salt || !expectedHash) {
    return false;
  }

  try {
    const { hash } = hashPassword(password, salt);
    return constantTimeEqual(hash, expectedHash);
  } catch {
    return false;
  }
}

/** Compares two hex strings without leaking length or content via timing. */
export function constantTimeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const hashA = createHash("sha256").update(a, "utf8").digest();
  const hashB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB) && a.length === b.length;
}

// ---------------------------------------------------------------------------
// Personal data encryption (AES-256-GCM)
// ---------------------------------------------------------------------------

const ENC_PREFIX = "enc:v1:";
// Envelope: enc:v1:<iv>:<tag>:<ciphertext>, all base64url.
const ENC_PARTS = 5;

/** Encrypts a value for storage. Returns ciphertext with an auth tag. */
export function encryptField(value: string): string {
  if (value === "" || value === null || value === undefined) {
    return value ?? "";
  }

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key32(getDataKey()), iv);
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString("base64url")}:${tag.toString(
    "base64url",
  )}:${encrypted.toString("base64url")}`;
}

/**
 * Decrypts a stored value. Values that are not in our encrypted format are
 * returned unchanged, so rows written before encryption keep working.
 */
export function decryptField(value: string | null): string {
  if (!value || !value.startsWith(ENC_PREFIX)) {
    return value ?? "";
  }

  try {
    // Tolerate the earlier double-colon envelope so pre-fix rows still open.
    const parts = value.replace("enc:v1::", ENC_PREFIX).split(":");
    if (parts.length !== ENC_PARTS) {
      return "[unable to decrypt]";
    }
    const [, , ivB64, tagB64, dataB64] = parts;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      key32(getDataKey()),
      Buffer.from(ivB64, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    // Wrong key or tampered row: never leak partial or broken content.
    return "[unable to decrypt]";
  }
}

/** True when a stored value looks like our encrypted format. */
export function isEncrypted(value: string): boolean {
  return value.startsWith(ENC_PREFIX);
}

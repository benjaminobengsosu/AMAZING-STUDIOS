import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";

/**
 * AES-256-GCM encryption for API keys stored in the database.
 * The encryption key comes from VAULT_ENCRYPTION_KEY (64 hex chars).
 * If it is not set, a key is derived from ADMIN_PEPPER / DATABASE_URL so
 * encryption still works, but setting a dedicated key is recommended.
 */

function getEncryptionKey(): Buffer {
  const configured = process.env.VAULT_ENCRYPTION_KEY?.trim();
  if (configured && /^[0-9a-fA-F]{64}$/.test(configured)) {
    return Buffer.from(configured, "hex");
  }

  const fallback =
    process.env.ADMIN_PEPPER?.trim() || process.env.DATABASE_URL || "";
  if (!fallback) {
    throw new Error("No encryption key material configured.");
  }

  // HKDF-style derivation via scrypt for a stable 32-byte key.
  return scryptSync(fallback, "amazing-studios-vault-v1", 32);
}

export function encryptSecret(plaintext: string): {
  encryptedValue: string;
  iv: string;
  authTag: string;
} {
  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedValue: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

export function decryptSecret(
  encryptedValue: string,
  iv: string,
  authTag: string,
): string {
  const key = getEncryptionKey();
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(authTag, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/** Shows only the first 3 and last 2 characters of a secret. */
export function maskSecret(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 5) {
    return "•••••";
  }
  return `${trimmed.slice(0, 3)}••••••••${trimmed.slice(-2)}`;
}

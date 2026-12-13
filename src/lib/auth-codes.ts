import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { authCodes } from "@/db/schema";

/**
 * One-time codes for admin login verification and password reset.
 *
 * Only the SHA-256 of the code is stored, so a database leak does not expose
 * live codes. Each code expires, can be used once, and is limited to a small
 * number of entry attempts.
 */

export const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const MAX_CODE_ATTEMPTS = 5;

export type CodePurpose = "login" | "reset";

export function hashCode(code: string): string {
  return createHash("sha256").update(code.trim(), "utf8").digest("hex");
}

export function generateCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Issues a fresh code, invalidating any earlier unused code for the same purpose. */
export async function issueCode(
  purpose: CodePurpose,
  email: string,
): Promise<string> {
  const code = generateCode();

  await db
    .update(authCodes)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(authCodes.purpose, purpose),
        eq(authCodes.email, email.toLowerCase()),
        isNull(authCodes.usedAt),
      ),
    );

  await db.insert(authCodes).values({
    purpose,
    email: email.toLowerCase(),
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });

  return code;
}

export type VerifyResult =
  | { ok: true; id: number }
  | { ok: false; error: string };

/** Checks expiry, usage and attempt limits before comparing in constant time. */
export async function verifyCode(
  purpose: CodePurpose,
  email: string,
  code: string,
): Promise<VerifyResult> {
  const rows = await db
    .select()
    .from(authCodes)
    .where(
      and(
        eq(authCodes.purpose, purpose),
        eq(authCodes.email, email.toLowerCase()),
        isNull(authCodes.usedAt),
      ),
    )
    .orderBy(desc(authCodes.createdAt))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return { ok: false, error: "No code is active. Request a new one." };
  }

  if (new Date(row.expiresAt).getTime() <= Date.now()) {
    return { ok: false, error: "That code has expired. Request a new one." };
  }

  if (row.attempts >= MAX_CODE_ATTEMPTS) {
    return { ok: false, error: "Too many attempts. Request a new code." };
  }

  // Compare digests in constant time so a wrong code cannot be timed.
  const expected = createHash("sha256").update(row.codeHash, "utf8").digest();
  const given = createHash("sha256").update(hashCode(code), "utf8").digest();
  const matches = timingSafeEqual(expected, given);

  if (!matches) {
    await db
      .update(authCodes)
      .set({ attempts: row.attempts + 1 })
      .where(eq(authCodes.id, row.id));
    return { ok: false, error: "That code is not correct." };
  }

  await db
    .update(authCodes)
    .set({ usedAt: new Date() })
    .where(eq(authCodes.id, row.id));

  return { ok: true, id: row.id };
}

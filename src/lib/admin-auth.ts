import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";

export const ADMIN_COOKIE_NAME = "as_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export type UserRole = "admin" | "editor";

export type AuthenticatedUser = {
  id: number;
  email: string;
  role: UserRole;
};

/**
 * Password hashing: scrypt with a per-user random salt PLUS a server-side
 * pepper (ADMIN_PEPPER) that is never stored in the database. Even if the
 * database leaks, passwords cannot be cracked without the pepper.
 */
const SCRYPT_KEY_LENGTH = 64;

function getPepper(): string {
  return process.env.ADMIN_PEPPER?.trim() || "";
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(
    `${password}:${getPepper()}`,
    salt,
    SCRYPT_KEY_LENGTH,
  ).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex || expectedHex.length !== SCRYPT_KEY_LENGTH * 2) {
    return false;
  }

  try {
    const derived = scryptSync(
      `${password}:${getPepper()}`,
      salt,
      SCRYPT_KEY_LENGTH,
    );
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * First-run bootstrap: when the users table is empty, create the initial
 * admin account from ADMIN_EMAIL / ADMIN_PASSWORD environment variables.
 */
export async function ensureBootstrapAdmin(): Promise<void> {
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .limit(1);

  if (existing.length > 0) {
    return;
  }

  const email = (process.env.ADMIN_EMAIL || "benjaminobengsosu@gmail.com")
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || "";

  if (!email || password.length < 12) {
    return;
  }

  await db.insert(users).values({
    email,
    passwordHash: hashPassword(password),
    role: "admin",
  });
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<AuthenticatedUser | null> {
  await ensureBootstrapAdmin();

  const normalizedEmail = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role as UserRole,
  };
}

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);

  await db.insert(sessions).values({
    tokenHash: hashToken(token),
    userId,
    expiresAt,
  });

  return token;
}

export async function destroySession(token: string): Promise<void> {
  await db
    .delete(sessions)
    .where(eq(sessions.tokenHash, hashToken(token)));
}

/** Resolves the current session cookie to a user, or null. */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .limit(1);

  const user = rows[0];
  if (!user) {
    return null;
  }

  return { id: user.id, email: user.email, role: user.role as UserRole };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getCurrentUser()) !== null;
}

/**
 * Role check for API routes. Returns the user when allowed, otherwise null.
 * - "admin"  : everything
 * - "editor" : content only (settings, portfolio, services)
 */
export async function requireRole(
  allowed: UserRole[],
): Promise<AuthenticatedUser | null> {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  if (user.role === "admin") {
    return user;
  }
  return allowed.includes(user.role) ? user : null;
}

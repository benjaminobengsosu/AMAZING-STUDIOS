import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  adminNotificationEmail,
  createPendingToken,
  createSessionToken,
  isValidPassword,
  verifyPendingToken,
} from "@/lib/admin-auth";
import { issueCode, verifyCode } from "@/lib/auth-codes";
import { sendAuthCode } from "@/lib/email";
import { checkLockout, clearFailures, recordFailure } from "@/lib/login-guard";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonResponse(body: unknown, status: number, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function clientKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

async function setSessionCookie(): Promise<Response | null> {
  const token = await createSessionToken();
  if (!token) return null;

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return null;
}

/** True when a one-time code can actually be delivered. */
function emailAvailable(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Unsupported content type." }, 415);
  }

  const rate = checkRateLimit(`admin-login:${clientKey(request)}`, {
    limit: 12,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Too many attempts. Please wait and try again." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  let body: { password?: unknown; pending?: unknown; code?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request." }, 400);
  }

  // ---- Second step: verify the one-time code ----
  if (typeof body.pending === "string" && typeof body.code === "string") {
    if (!(await verifyPendingToken(body.pending))) {
      return jsonResponse(
        { error: "That sign-in attempt expired. Start again." },
        401,
      );
    }

    const result = await verifyCode(
      "login",
      adminNotificationEmail(),
      body.code,
    );
    if (!result.ok) {
      return jsonResponse({ error: result.error }, 401);
    }

    const denied = await setSessionCookie();
    if (denied) return denied;
    return jsonResponse({ ok: true }, 200);
  }

  // ---- First step: password ----
  const key = clientKey(request);
  const lock = checkLockout(key);
  if (lock.locked) {
    return jsonResponse(
      {
        error: `Too many failed attempts. Locked for ${Math.ceil(
          lock.retryAfterSeconds / 60,
        )} minutes.`,
        locked: true,
        retryAfter: lock.retryAfterSeconds,
      },
      429,
      { "Retry-After": String(lock.retryAfterSeconds) },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!(await isValidPassword(password))) {
    const state = recordFailure(key);
    return jsonResponse(
      {
        error: state.locked
          ? "Too many failed attempts. Locked for 15 minutes."
          : `Incorrect password. ${state.attemptsLeft} attempt${
              state.attemptsLeft === 1 ? "" : "s"
            } left before lockout.`,
        locked: state.locked,
        attemptsLeft: state.attemptsLeft,
        retryAfter: state.retryAfterSeconds,
      },
      state.locked ? 429 : 401,
      state.locked
        ? { "Retry-After": String(state.retryAfterSeconds) }
        : undefined,
    );
  }

  clearFailures(key);

  // ---- Second verification step, when email delivery is available ----
  if (emailAvailable()) {
    const email = adminNotificationEmail();
    const code = await issueCode("login", email);
    const delivered = await sendAuthCode(email, code, "login");

    if (delivered.sent) {
      const pending = await createPendingToken();
      if (pending) {
        return jsonResponse(
          {
            requiresCode: true,
            pending,
            message: "We sent a 6-digit code to your admin email.",
          },
          200,
        );
      }
    }

    // Delivery failed. Signing in anyway keeps the administrator from being
    // locked out by an email provider outage; the failure is logged above.
    console.error(
      "Admin 2FA skipped, code delivery failed:",
      delivered.reason,
    );
  }

  const denied = await setSessionCookie();
  if (denied) return denied;
  return jsonResponse({ ok: true }, 200);
}

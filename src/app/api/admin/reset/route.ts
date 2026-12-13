import { adminNotificationEmail, setPassword } from "@/lib/admin-auth";
import { issueCode, verifyCode } from "@/lib/auth-codes";
import { sendAuthCode } from "@/lib/email";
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

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) return null;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Step 1: send a reset code to the admin address. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }

  const rate = checkRateLimit(`admin-reset:${clientKey(request)}`, {
    limit: 4,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Too many reset requests. Try again later." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  const body = await readJson(request);
  if (!body) return jsonResponse({ error: "Invalid request." }, 400);

  const adminEmail = adminNotificationEmail();
  const requested =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  // Only the registered admin address may request a reset. The same response
  // is returned either way so the endpoint cannot be used to probe addresses.
  if (!process.env.RESEND_API_KEY?.trim()) {
    return jsonResponse(
      {
        error:
          "Password reset by email is not configured yet. Set RESEND_API_KEY in your environment, or update ADMIN_PASSWORD in Vercel.",
        configured: false,
      },
      503,
    );
  }

  if (requested !== adminEmail.toLowerCase()) {
    return jsonResponse({ ok: true, message: "If that address is on file, a code is on its way." }, 200);
  }

  const code = await issueCode("reset", adminEmail);
  const delivered = await sendAuthCode(adminEmail, code, "reset");

  if (!delivered.sent) {
    console.error("Reset code delivery failed:", delivered.reason);
    return jsonResponse(
      { error: "The code could not be sent. Try again shortly." },
      502,
    );
  }

  return jsonResponse(
    { ok: true, message: "If that address is on file, a code is on its way." },
    200,
  );
}

/** Step 2: verify the code and store a new password. */
export async function PUT(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }

  const rate = checkRateLimit(`admin-reset-confirm:${clientKey(request)}`, {
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Too many attempts. Try again later." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  const body = await readJson(request);
  if (!body) return jsonResponse({ error: "Invalid request." }, 400);

  const adminEmail = adminNotificationEmail();
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const newPassword =
    typeof body.newPassword === "string" ? body.newPassword : "";

  if (email !== adminEmail.toLowerCase()) {
    return jsonResponse({ error: "That address cannot reset this account." }, 403);
  }

  if (newPassword.length < 12) {
    return jsonResponse(
      { error: "The new password must be at least 12 characters." },
      422,
    );
  }

  const result = await verifyCode("reset", adminEmail, code);
  if (!result.ok) {
    return jsonResponse({ error: result.error }, 401);
  }

  try {
    await setPassword(newPassword);
  } catch (error) {
    console.error("Password reset failed:", error);
    return jsonResponse(
      { error: "The password could not be saved. Try again." },
      500,
    );
  }

  return jsonResponse(
    { ok: true, message: "Password updated. You can sign in now." },
    200,
  );
}

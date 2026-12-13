import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { encryptField } from "@/lib/crypto";
import { notifyNewInquiry } from "@/lib/email";
import { inquirySchema } from "@/lib/inquiry-schema";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 10_000;

function jsonResponse(body: unknown, status: number, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

/** Rejects cross-site form submissions by comparing the Origin to the Host. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }
  const host = request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** Reads the request body, stopping as soon as it exceeds the limit. */
async function readLimitedBody(
  request: Request,
  limit: number,
): Promise<string | null> {
  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

/** Converts empty form strings to undefined so optional fields validate. */
function normalizePayload(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return raw;
  }
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [
      key,
      typeof value === "string" && value.trim() === "" ? undefined : value,
    ]),
  );
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Unsupported content type." }, 415);
  }

  const rate = checkRateLimit(`inquiry:${getClientKey(request)}`, {
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Too many requests. Please try again later." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  const bodyText = await readLimitedBody(request, MAX_BODY_BYTES);
  if (bodyText === null) {
    return jsonResponse({ error: "Request is too large." }, 413);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(bodyText);
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = inquirySchema.safeParse(normalizePayload(raw));
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Please check your entries." },
      422,
    );
  }

  const data = parsed.data;

  // Bots that fill the hidden honeypot field receive a success response
  // but nothing is stored.
  if (data.website && data.website.trim() !== "") {
    return jsonResponse({ ok: true }, 201);
  }

  try {
    // Personal data is encrypted at rest, so raw user details are never
    // readable by anyone with direct database access.
    await db.insert(inquiries).values({
      name: encryptField(data.name),
      email: encryptField(data.email.toLowerCase()),
      phone: data.phone ? encryptField(data.phone) : null,
      company: data.company ? encryptField(data.company) : null,
      projectType: data.projectType,
      budget: data.budget ?? null,
      message: encryptField(data.message),
    });

    // The alert is best-effort: the enquiry is already stored, so a delivery
    // problem must not turn a successful save into an error response.
    await notifyNewInquiry({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone ?? null,
      company: data.company ?? null,
      projectType: data.projectType,
      budget: data.budget ?? null,
      message: data.message,
    });

    return jsonResponse({ ok: true }, 201);
  } catch (error) {
    console.error("Failed to save inquiry:", error);
    return jsonResponse(
      { error: "We could not send your message. Please try again shortly." },
      500,
    );
  }
}

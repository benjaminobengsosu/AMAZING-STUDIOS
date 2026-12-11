import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";
import { encryptSecret, maskSecret } from "@/lib/crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[A-Z0-9_]+$/i, "Use letters, numbers and underscores only."),
  value: z.string().trim().min(8).max(2000),
});

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const user = await requireRole(["admin"]);
  if (!user) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  try {
    // Never select the ciphertext columns: only masked previews leave the server.
    const rows = await db
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        maskedPreview: apiKeys.maskedPreview,
        createdAt: apiKeys.createdAt,
        updatedAt: apiKeys.updatedAt,
      })
      .from(apiKeys)
      .orderBy(asc(apiKeys.name));
    return jsonResponse({ keys: rows }, 200);
  } catch {
    return jsonResponse({ error: "Could not load vault." }, 500);
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const user = await requireRole(["admin"]);
  if (!user) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Invalid key data." },
      422,
    );
  }

  const name = parsed.data.name.toUpperCase();
  const sealed = encryptSecret(parsed.data.value);

  try {
    const existing = await db
      .select({ id: apiKeys.id })
      .from(apiKeys)
      .where(eq(apiKeys.name, name))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(apiKeys)
        .set({
          encryptedValue: sealed.encryptedValue,
          iv: sealed.iv,
          authTag: sealed.authTag,
          maskedPreview: maskSecret(parsed.data.value),
          updatedAt: new Date(),
        })
        .where(eq(apiKeys.name, name));
    } else {
      await db.insert(apiKeys).values({
        name,
        encryptedValue: sealed.encryptedValue,
        iv: sealed.iv,
        authTag: sealed.authTag,
        maskedPreview: maskSecret(parsed.data.value),
      });
    }

    return jsonResponse({ ok: true, name }, 201);
  } catch {
    return jsonResponse({ error: "Could not store key." }, 500);
  }
}

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const user = await requireRole(["admin"]);
  if (!user) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: "Invalid key id." }, 400);
  }

  try {
    const deleted = await db
      .delete(apiKeys)
      .where(eq(apiKeys.id, id))
      .returning({ id: apiKeys.id });

    if (deleted.length === 0) {
      return jsonResponse({ error: "Key not found." }, 404);
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not delete key." }, 500);
  }
}

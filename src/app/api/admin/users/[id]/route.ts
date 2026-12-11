import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  role: z.enum(["admin", "editor"]),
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

function parseId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const actor = await requireRole(["admin"]);
  if (!actor) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  const id = parseId((await params).id);
  if (id === null) {
    return jsonResponse({ error: "Invalid user id." }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: "Invalid role." }, 422);
  }

  try {
    const updated = await db
      .update(users)
      .set({ role: parsed.data.role })
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email, role: users.role });

    if (updated.length === 0) {
      return jsonResponse({ error: "User not found." }, 404);
    }

    return jsonResponse({ user: updated[0] }, 200);
  } catch {
    return jsonResponse({ error: "Could not update user." }, 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const actor = await requireRole(["admin"]);
  if (!actor) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  const id = parseId((await params).id);
  if (id === null) {
    return jsonResponse({ error: "Invalid user id." }, 400);
  }

  if (id === actor.id) {
    return jsonResponse({ error: "You cannot delete your own account." }, 400);
  }

  try {
    const deleted = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });

    if (deleted.length === 0) {
      return jsonResponse({ error: "User not found." }, 404);
    }

    // Sessions cascade-delete via the foreign key, but clear explicitly too.
    await db.delete(sessions).where(eq(sessions.userId, id));

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not delete user." }, 500);
  }
}

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { portfolioProjects } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  link: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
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

async function requireAdmin(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  const actor = await requireRole(["admin", "editor"]);
  if (!actor) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }
  return null;
}

function parseId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) {
    return jsonResponse({ error: "Invalid project id." }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
      422,
    );
  }

  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) {
      patch[key] = key === "imageUrl" || key === "link" ? value || null : value;
    }
  }

  if (Object.keys(patch).length === 0) {
    return jsonResponse({ error: "Nothing to update." }, 422);
  }

  try {
    const updated = await db
      .update(portfolioProjects)
      .set(patch)
      .where(eq(portfolioProjects.id, id))
      .returning();

    if (updated.length === 0) {
      return jsonResponse({ error: "Project not found." }, 404);
    }

    return jsonResponse({ project: updated[0] }, 200);
  } catch {
    return jsonResponse({ error: "Could not update project." }, 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) {
    return jsonResponse({ error: "Invalid project id." }, 400);
  }

  try {
    const deleted = await db
      .delete(portfolioProjects)
      .where(eq(portfolioProjects.id, id))
      .returning({ id: portfolioProjects.id });

    if (deleted.length === 0) {
      return jsonResponse({ error: "Project not found." }, 404);
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not delete project." }, 500);
  }
}

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { portfolioItems } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { PORTFOLIO_VARIANTS } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  sector: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(10).max(400).optional(),
  url: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9.-]+$/i, "Use a plain domain, e.g. example.com.gh")
    .optional(),
  variant: z.enum(PORTFOLIO_VARIANTS).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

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

async function requireAuth(request: Request): Promise<Response | null> {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }
  if (!(await isAdminAuthenticated())) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }
  return null;
}

async function parseId(rawId: string): Promise<number | null> {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAuth(request);
  if (denied) return denied;

  const { id: rawId } = await params;
  const id = await parseId(rawId);
  if (!id) return jsonResponse({ error: "Invalid project id." }, 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Please check the entries." },
      422,
    );
  }

  try {
    const updated = await db
      .update(portfolioItems)
      .set(parsed.data)
      .where(eq(portfolioItems.id, id))
      .returning({ id: portfolioItems.id });

    if (updated.length === 0) {
      return jsonResponse({ error: "Project not found." }, 404);
    }
    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not update this project." }, 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAuth(request);
  if (denied) return denied;

  const { id: rawId } = await params;
  const id = await parseId(rawId);
  if (!id) return jsonResponse({ error: "Invalid project id." }, 400);

  try {
    const deleted = await db
      .delete(portfolioItems)
      .where(eq(portfolioItems.id, id))
      .returning({ id: portfolioItems.id });

    if (deleted.length === 0) {
      return jsonResponse({ error: "Project not found." }, 404);
    }
    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not delete this project." }, 500);
  }
}

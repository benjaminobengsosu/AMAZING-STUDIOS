import { asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { portfolioProjects } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  link: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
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

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const rows = await db
      .select()
      .from(portfolioProjects)
      .orderBy(asc(portfolioProjects.sortOrder), asc(portfolioProjects.id));
    return jsonResponse({ projects: rows }, 200);
  } catch {
    return jsonResponse({ error: "Could not load portfolio." }, 500);
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
      422,
    );
  }

  const data = parsed.data;

  try {
    const [created] = await db
      .insert(portfolioProjects)
      .values({
        title: data.title,
        category: data.category,
        description: data.description,
        imageUrl: data.imageUrl || null,
        link: data.link || null,
        sortOrder: data.sortOrder,
      })
      .returning();

    return jsonResponse({ project: created }, 201);
  } catch {
    return jsonResponse({ error: "Could not create project." }, 500);
  }
}

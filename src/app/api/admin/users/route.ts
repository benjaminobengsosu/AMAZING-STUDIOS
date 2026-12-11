import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, requireRole } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(200),
  role: z.enum(["admin", "editor"]).default("editor"),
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
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.id));
    return jsonResponse({ users: rows }, 200);
  } catch {
    return jsonResponse({ error: "Could not load users." }, 500);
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
      { error: parsed.error.issues[0]?.message ?? "Invalid user data." },
      422,
    );
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing.length > 0) {
      return jsonResponse({ error: "A user with this email already exists." }, 409);
    }

    const [created] = await db
      .insert(users)
      .values({
        email,
        passwordHash: hashPassword(parsed.data.password),
        role: parsed.data.role,
      })
      .returning({ id: users.id, email: users.email, role: users.role });

    return jsonResponse({ user: created }, 201);
  } catch {
    return jsonResponse({ error: "Could not create user." }, 500);
  }
}

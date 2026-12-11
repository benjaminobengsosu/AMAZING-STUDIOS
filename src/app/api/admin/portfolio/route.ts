import { z } from "zod";
import { db } from "@/db";
import { portfolioItems } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { PORTFOLIO_VARIANTS } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
  sector: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(400),
  url: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9.-]+$/i, "Use a plain domain, e.g. example.com.gh"),
  variant: z.enum(PORTFOLIO_VARIANTS),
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

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request not allowed." }, 403);
  }

  if (!(await isAdminAuthenticated())) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message ?? "Please check the entries." },
      422,
    );
  }

  try {
    const count = await db.$count(portfolioItems);
    const created = await db
      .insert(portfolioItems)
      .values({ ...parsed.data, sortOrder: parsed.data.sortOrder ?? count + 1 })
      .returning({ id: portfolioItems.id });

    return jsonResponse({ ok: true, id: created[0]?.id }, 201);
  } catch {
    return jsonResponse({ error: "Could not add this project." }, 500);
  }
}

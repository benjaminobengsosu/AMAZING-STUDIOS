import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";
import { INQUIRY_STATUSES } from "@/lib/inquiry-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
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

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: "Invalid enquiry id." }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: "Invalid status." }, 422);
  }

  try {
    const updated = await db
      .update(inquiries)
      .set({ status: parsed.data.status })
      .where(eq(inquiries.id, id))
      .returning({ id: inquiries.id });

    if (updated.length === 0) {
      return jsonResponse({ error: "Enquiry not found." }, 404);
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not update this enquiry." }, 500);
  }
}

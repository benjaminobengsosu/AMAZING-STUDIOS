import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/admin-auth";
import { getSettings, isAllowedSettingKey, SETTING_FIELDS } from "@/lib/settings";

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

  const settings = await getSettings();
  return jsonResponse({ settings, fields: SETTING_FIELDS }, 200);
}

export async function PUT(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return jsonResponse({ error: "Invalid settings payload." }, 400);
  }

  const entries = Object.entries(body as Record<string, unknown>).filter(
    ([key, value]) => isAllowedSettingKey(key) && typeof value === "string",
  );

  if (entries.length === 0) {
    return jsonResponse({ error: "No editable settings provided." }, 422);
  }

  const maxLengths = new Map(SETTING_FIELDS.map((f) => [f.key, f.maxLength]));

  try {
    for (const [key, value] of entries) {
      const max = maxLengths.get(key) ?? 2000;
      const cleaned = (value as string).trim().slice(0, max);
      await db
        .insert(siteSettings)
        .values({ key, value: cleaned })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: cleaned, updatedAt: new Date() },
        });
    }
    return jsonResponse({ ok: true, updated: entries.length }, 200);
  } catch {
    return jsonResponse({ error: "Could not save settings." }, 500);
  }
}

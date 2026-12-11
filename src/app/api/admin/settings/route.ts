import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getSiteContent,
  saveSettings,
  sanitizeSettings,
  settingDefaults,
} from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  return jsonResponse(
    { settings: await getSiteContent(), defaults: settingDefaults },
    200,
  );
}

export async function PUT(request: Request) {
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

  const parsed = sanitizeSettings(raw);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, 422);
  }

  try {
    await saveSettings(parsed.values);
    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Could not save settings." }, 500);
  }
}

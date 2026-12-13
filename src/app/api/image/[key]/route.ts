import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { IMAGE_SLOTS } from "@/lib/site-settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Serves an admin-managed image from the database.
 *
 * Images are stored as data URLs in site_settings so they survive redeploys,
 * which the filesystem on a serverless host does not. Unknown keys and empty
 * slots return 404 so the page can fall back to the built-in file.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;

  if (!IMAGE_SLOTS.some((slot) => slot.key === key)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const rows = await db
      .select({ value: siteSettings.value })
      .from(siteSettings)
      .where(eq(siteSettings.key, key))
      .limit(1);

    const stored = rows[0]?.value ?? "";
    if (!stored) {
      return new Response("Not found", { status: 404 });
    }

    if (stored.startsWith("http://") || stored.startsWith("https://")) {
      return Response.redirect(stored, 302);
    }

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/.exec(stored);
    if (!match) {
      return new Response("Not found", { status: 404 });
    }

    const [, mime, payload] = match;
    const bytes = Buffer.from(payload, "base64");

    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Image read failed:", error);
    return new Response("Not found", { status: 404 });
  }
}

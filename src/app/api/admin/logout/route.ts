import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, destroySession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (token) {
    await destroySession(token);
  }

  cookieStore.delete(ADMIN_COOKIE_NAME);
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

import type { Metadata } from "next";
import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { INQUIRY_STATUS_LABELS, type InquiryStatus } from "@/lib/inquiry-status";
import { isAdminConfigured } from "@/lib/admin-auth";
import { decryptField } from "@/lib/crypto";
import { LoginForm } from "@/components/admin/login-form";
import { LogoutButton } from "@/components/admin/logout-button";
import { StatusSelect } from "@/components/admin/status-select";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f9fc] px-6">
        <div className="w-full">
          {!(await isAdminConfigured()) && (
            <p
              role="alert"
              className="mx-auto mb-4 max-w-sm rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Admin access is not configured. Set ADMIN_PASSWORD (12+ characters),
              ADMIN_PASSWORD_HASH, or a .admin-secret file on the server, then
              restart.
            </p>
          )}
          <LoginForm />
        </div>
      </main>
    );
  }

  type InquiryRow = (typeof inquiries.$inferSelect);
  let rows: InquiryRow[] = [];
  let counts: { status: string; total: number }[] = [];
  let loadError = false;

  try {
    [rows, counts] = await Promise.all([
      db
        .select()
        .from(inquiries)
        .orderBy(desc(inquiries.createdAt))
        .limit(200),
      db
        .select({
          status: inquiries.status,
          total: sql<number>`count(*)::int`,
        })
        .from(inquiries)
        .groupBy(inquiries.status),
    ]);
    // Decrypt personal fields for display; non-encrypted legacy rows pass through.
    rows = rows.map((row) => ({
      ...row,
      name: decryptField(row.name),
      email: decryptField(row.email),
      phone: row.phone ? decryptField(row.phone) : row.phone,
      company: row.company ? decryptField(row.company) : row.company,
      message: decryptField(row.message),
    }));
  } catch {
    loadError = true;
  }

  const countFor = (status: InquiryStatus) =>
    counts.find((c) => c.status === status)?.total ?? 0;

  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <header className="border-b border-[#e3e8f0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div>
              <p className="font-display text-base font-bold text-[#222222]">
                Amazing Studios
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1e88e5]">
                Enquiries Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/settings"
              className="rounded-full bg-[#1e88e5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1976d2]"
            >
              Site settings
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-[#555555] transition hover:text-[#222222]"
            >
              View site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {loadError && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            The enquiries table could not be read. Check the database schema
            (npm run db:push) and try again.
          </p>
        )}
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map((status) => (
            <div
              key={status}
              className="rounded-2xl border border-[#e3e8f0] bg-white p-5"
            >
              <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[#6b7280]">
                {INQUIRY_STATUS_LABELS[status]}
              </dt>
              <dd className="mt-2 font-display text-3xl font-bold text-[#222222]">
                {countFor(status)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#e3e8f0] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e3e8f0] bg-[#f7f9fc] font-mono text-[11px] uppercase tracking-[0.12em] text-[#6b7280]">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-medium">Received</th>
                <th scope="col" className="px-5 py-3.5 font-medium">Contact</th>
                <th scope="col" className="px-5 py-3.5 font-medium">Project</th>
                <th scope="col" className="px-5 py-3.5 font-medium">Message</th>
                <th scope="col" className="px-5 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#6b7280]">
                    No enquiries yet.
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#6b7280]">
                    {DATE_FORMAT.format(row.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#222222]">{row.name}</p>
                    <a
                      href={`mailto:${row.email}`}
                      className="text-[#1e88e5] underline underline-offset-2 hover:text-[#1976d2]"
                    >
                      {row.email}
                    </a>
                    {row.phone && (
                      <p className="mt-0.5 text-[#6b7280]">{row.phone}</p>
                    )}
                    {row.company && (
                      <p className="mt-0.5 text-[#6b7280]">{row.company}</p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-[#374151]">
                    <p className="font-medium">{row.projectType}</p>
                    {row.budget && (
                      <p className="mt-0.5 text-xs text-[#6b7280]">{row.budget}</p>
                    )}
                  </td>
                  <td className="max-w-md px-5 py-4">
                    <p className="whitespace-pre-wrap break-words text-[#374151]">
                      {row.message}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <StatusSelect
                      id={row.id}
                      initialStatus={row.status as InquiryStatus}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

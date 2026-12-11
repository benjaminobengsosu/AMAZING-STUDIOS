import type { Metadata } from "next";
import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { getCurrentUser } from "@/lib/admin-auth";
import { INQUIRY_STATUS_LABELS, type InquiryStatus } from "@/lib/inquiry-status";
import { LoginForm } from "@/components/admin/login-form";
import { LogoutButton } from "@/components/admin/logout-button";
import { StatusSelect } from "@/components/admin/status-select";
import { AdminTabs } from "@/components/admin/admin-tabs";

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
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f9fc] px-6">
        <div className="w-full">
          <LoginForm />
        </div>
      </main>
    );
  }

  let rows: (typeof inquiries.$inferSelect)[] = [];
  let counts: { status: string; total: number }[] = [];
  let loadError = false;

  // Enquiries contain client personal data: only admins may load them.
  if (currentUser.role === "admin") {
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
    } catch {
      loadError = true;
    }
  }

  const countFor = (status: InquiryStatus) =>
    counts.find((c) => c.status === status)?.total ?? 0;

  const enquiriesContent = (
    <div>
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
            className="rounded-2xl border border-[#e8e8e8] bg-white p-5"
          >
            <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[#888888]">
              {INQUIRY_STATUS_LABELS[status]}
            </dt>
            <dd className="mt-2 font-display text-3xl font-bold text-[#222222]">
              {countFor(status)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-[#e8e8e8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e8e8e8] bg-[#f7f9fc] font-mono text-[11px] uppercase tracking-[0.12em] text-[#888888]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-medium">Received</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Contact</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Project</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Message</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-[#888888]">
                  No enquiries yet.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#777777]">
                  {DATE_FORMAT.format(row.createdAt)}
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#222222]">{row.name}</p>
                  <a
                    href={`mailto:${row.email}`}
                    className="text-[#1e88e5] underline underline-offset-2 hover:text-[#1565c0]"
                  >
                    {row.email}
                  </a>
                  {row.company && (
                    <p className="mt-0.5 text-[#777777]">{row.company}</p>
                  )}
                </td>
                <td className="px-5 py-4 text-[#3F352E]">
                  <p className="font-medium">{row.projectType}</p>
                  {row.budget && (
                    <p className="mt-0.5 text-xs text-[#777777]">{row.budget}</p>
                  )}
                </td>
                <td className="max-w-md px-5 py-4">
                  <p className="whitespace-pre-wrap break-words text-[#3F352E]">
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
  );

  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <header className="border-b border-[#e8e8e8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div>
              <p className="font-display text-base font-bold text-[#222222]">
                Amazing Studios
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1e88e5]">
                Control Dashboard &middot; {currentUser.email} ({currentUser.role})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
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
        <AdminTabs
          enquiriesContent={enquiriesContent}
          userRole={currentUser.role}
        />
      </div>
    </main>
  );
}

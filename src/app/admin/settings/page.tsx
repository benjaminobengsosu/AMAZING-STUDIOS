import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { portfolioItems } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteContent } from "@/lib/settings";
import { LoginForm } from "@/components/admin/login-form";
import { LogoutButton } from "@/components/admin/logout-button";
import { PortfolioManager } from "@/components/admin/portfolio-manager";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = {
  title: "Site settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminSettingsPage() {
  if (!(await isAdminAuthenticated())) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FAF7F2] px-6">
        <LoginForm />
      </main>
    );
  }

  const content = await getSiteContent();

  let items: {
    id: number;
    name: string;
    sector: string;
    description: string;
    url: string;
    variant: string;
  }[] = [];

  try {
    items = await db
      .select({
        id: portfolioItems.id,
        name: portfolioItems.name,
        sector: portfolioItems.sector,
        description: portfolioItems.description,
        url: portfolioItems.url,
        variant: portfolioItems.variant,
      })
      .from(portfolioItems)
      .orderBy(asc(portfolioItems.sortOrder), asc(portfolioItems.id));
  } catch {
    items = [];
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <header className="border-b border-[#E6DDD0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <p className="font-display text-base font-bold text-[#231C18]">
              Amazing Studios admin
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C84B24]">
              Site settings
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="text-sm font-medium text-[#5E544C] transition hover:text-[#231C18]"
            >
              Enquiries
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-[#5E544C] transition hover:text-[#231C18]"
            >
              View site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 max-w-3xl">
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#231C18]">
            Edit your website
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5E544C]">
            Change contact details, the homepage headline, footer text and
            payment numbers below. Changes appear on the homepage the moment you
            save them. Use <strong>double asterisks</strong> around a phrase to
            bold it.
          </p>
        </div>

        <SettingsForm initial={content} />

        <div className="mt-14">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#231C18]">
            Portfolio
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E544C]">
            These appear in the Recent builds section of the homepage. Replace
            the examples with your real client projects.
          </p>
          <div className="mt-6">
            <PortfolioManager items={items} />
          </div>
        </div>
      </div>
    </main>
  );
}

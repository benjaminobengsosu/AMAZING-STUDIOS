import { asc } from "drizzle-orm";
import { db } from "@/db";
import { portfolioItems, siteSettings } from "@/db/schema";
import {
  HEX_PATTERN,
  isImageKey,
  settingDefaults,
  type SettingKey,
  type SiteContent,
} from "@/lib/site-settings";

// Re-export the shared, database-free definitions so server code keeps a
// single import path. Client components must import from "@/lib/site-settings".
export * from "@/lib/site-settings";

/** Reads stored settings and merges them over the defaults. */
export async function getSiteContent(): Promise<SiteContent> {
  const content = { ...settingDefaults } as SiteContent;

  try {
    const rows = await db.select().from(siteSettings);
    for (const row of rows) {
      if (row.key in content && row.value.trim() !== "") {
        content[row.key as SettingKey] = row.value;
      }
    }
  } catch {
    // Settings are optional decoration: fall back to defaults rather than
    // taking the whole page down if the table is unavailable.
  }

  return content;
}

/** Only accepts known keys with bounded length, so junk cannot be stored. */
export function sanitizeSettings(
  raw: unknown,
): { ok: true; values: Partial<SiteContent> } | { ok: false; error: string } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: "Invalid request body." };
  }

  const values: Partial<SiteContent> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!(key in settingDefaults)) {
      continue;
    }
    if (typeof value !== "string") {
      return { ok: false, error: `"${key}" must be text.` };
    }

    // Images arrive as data URLs and are far larger than ordinary settings.
    if (isImageKey(key)) {
      const trimmed = value.trim();
      const limit = 1_500_000;
      if (trimmed.length > limit) {
        return { ok: false, error: "That image is too large. Use one under 1 MB." };
      }
      const acceptable =
        trimmed === "" ||
        trimmed.startsWith("data:image/") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("http://");
      if (!acceptable) {
        return { ok: false, error: `"${key}" must be an image.` };
      }
      values[key as SettingKey] = trimmed;
      continue;
    }

    if (value.length > 4000) {
      return { ok: false, error: `"${key}" is too long.` };
    }

    const trimmed = value.trim();
    if (key.startsWith("theme") && trimmed !== "" && !HEX_PATTERN.test(trimmed)) {
      return { ok: false, error: `"${key}" must be a 6-digit hex colour like #1e88e5.` };
    }

    values[key as SettingKey] = trimmed;
  }

  if (Object.keys(values).length === 0) {
    return { ok: false, error: "No valid settings supplied." };
  }

  return { ok: true, values };
}

export async function saveSettings(values: Partial<SiteContent>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: new Date() },
      });
  }
}

const defaultPortfolio = [
  {
    name: "Joy Kitchen",
    sector: "Hospitality",
    description:
      "Restaurant site with a live menu, table booking and catering enquiries.",
    url: "joykitchen.com.gh",
    variant: "restaurant",
    sortOrder: 1,
  },
  {
    name: "Ama Fashion",
    sector: "Retail",
    description:
      "Online store with a product catalogue, mobile checkout and order tracking.",
    url: "amafashion.com.gh",
    variant: "store",
    sortOrder: 2,
  },
  {
    name: "City Clinic",
    sector: "Healthcare",
    description:
      "Clinic website with services, practitioner profiles and appointment requests.",
    url: "cityclinic.com.gh",
    variant: "clinic",
    sortOrder: 3,
  },
];

/** Returns portfolio rows, seeding the example entries on first run. */
export async function getPortfolio() {
  try {
    const existing = await db
      .select()
      .from(portfolioItems)
      .orderBy(asc(portfolioItems.sortOrder), asc(portfolioItems.id));

    if (existing.length > 0) {
      return existing;
    }

    await db.insert(portfolioItems).values(defaultPortfolio);
    return await db
      .select()
      .from(portfolioItems)
      .orderBy(asc(portfolioItems.sortOrder), asc(portfolioItems.id));
  } catch {
    return defaultPortfolio.map((item, index) => ({
      ...item,
      id: index + 1,
      createdAt: new Date(),
    }));
  }
}

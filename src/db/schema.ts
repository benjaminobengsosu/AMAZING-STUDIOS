import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Project enquiries submitted from the website contact form.
 *
 * Personal fields are stored as AES-256-GCM ciphertext (see src/lib/crypto.ts),
 * so column widths are sized for the encrypted form rather than the plaintext:
 * ciphertext runs roughly 1.4x the original plus a 47-character envelope.
 * Input limits still mirror src/lib/inquiry-schema.ts.
 */
export const inquiries = pgTable(
  "inquiries",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 512 }).notNull(),
    phone: varchar("phone", { length: 160 }),
    company: varchar("company", { length: 255 }),
    projectType: varchar("project_type", { length: 60 }).notNull(),
    budget: varchar("budget", { length: 60 }),
    message: text("message").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("inquiries_created_at_idx").on(table.createdAt)],
);

export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;

/**
 * Key-value store for website content the admin can edit without a developer.
 * Keys mirror `settingDefaults` in src/lib/settings.ts.
 */
export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * Portfolio entries shown in the "Recent builds" section. The admin can add,
 * edit and remove these so real client work can be published without code.
 */
export const portfolioItems = pgTable(
  "portfolio_items",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: varchar("name", { length: 80 }).notNull(),
    sector: varchar("sector", { length: 60 }).notNull(),
    description: text("description").notNull(),
    url: varchar("url", { length: 120 }).notNull(),
    variant: varchar("variant", { length: 20 }).notNull().default("restaurant"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("portfolio_sort_order_idx").on(table.sortOrder)],
);

export type SiteSetting = typeof siteSettings.$inferSelect;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type NewPortfolioItem = typeof portfolioItems.$inferInsert;

/**
 * One-time codes for admin login verification and password reset.
 * Only the SHA-256 of the code is stored, never the code itself.
 */
export const authCodes = pgTable(
  "auth_codes",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    purpose: varchar("purpose", { length: 16 }).notNull(), // "login" | "reset"
    email: varchar("email", { length: 254 }).notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("auth_codes_email_idx").on(table.email)],
);

export type AuthCode = typeof authCodes.$inferSelect;

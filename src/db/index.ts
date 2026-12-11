import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

// Reuse a single connection pool across hot reloads in development.
const globalForDb = globalThis as typeof globalThis & {
  __amazingStudiosPool?: Pool;
};

export const pool =
  globalForDb.__amazingStudiosPool ??
  new Pool({
    connectionString: databaseUrl,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__amazingStudiosPool = pool;
}

export const db = drizzle(pool);
